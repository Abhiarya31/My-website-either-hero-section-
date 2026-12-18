import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./auth-config.js";

const signupForm = document.querySelector("#signup-form");
const signinForm = document.querySelector("#signin-form");
const signupStatus = document.querySelector("#signup-status");
const signinStatus = document.querySelector("#signin-status");
const configStatus = document.querySelector("#auth-config-status");
const modal = document.querySelector("#verification-modal");
const modalTitle = document.querySelector("#verification-title");
const modalMessage = document.querySelector("#verification-message");
const modalIcon = document.querySelector("#verification-icon");
const modalStatus = document.querySelector("#verification-status");
const resendButton = document.querySelector("#resend-verification");
const modalSigninButton = document.querySelector("#verification-signin");
const modalCloseButton = document.querySelector(".verification-close");
const emailVerifiedReturn = new URLSearchParams(window.location.search).get("type") === "signup"
  || new URLSearchParams(window.location.hash.slice(1)).get("type") === "signup";

let supabase;
let pendingVerificationEmail = "";
let modalPreviousFocus;

function openVerificationModal(email) {
  pendingVerificationEmail = email;
  modalPreviousFocus = document.activeElement;
  modalTitle.textContent = "Verify your email address";
  modalMessage.textContent = `We sent a verification link to ${email}. Open it to verify your email, then you can sign in.`;
  modalIcon.textContent = "✉";
  modalIcon.classList.remove("is-success", "is-loading");
  modalStatus.textContent = "";
  resendButton.hidden = false;
  modalSigninButton.hidden = false;
  modal.hidden = false;
  resendButton.focus();
}

function closeVerificationModal() {
  modal.hidden = true;
  if (modalPreviousFocus instanceof HTMLElement) modalPreviousFocus.focus();
}

function showAuthError(statusElement, error) {
  statusElement.textContent = error?.message || "Authentication failed. Please try again.";
}

function setFormBusy(form, busy) {
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = busy;
  submitButton.setAttribute("aria-busy", String(busy));
}

function showEmailVerifying() {
  modal.hidden = false;
  modalTitle.textContent = "Verifying your email";
  modalMessage.textContent = "Please wait while we confirm your email address.";
  modalIcon.textContent = "";
  modalIcon.classList.remove("is-success");
  modalIcon.classList.add("is-loading");
  modalStatus.textContent = "";
  resendButton.hidden = true;
  modalSigninButton.hidden = true;
}

function showEmailVerified(email) {
  modalTitle.textContent = "Your email has been verified";
  modalMessage.textContent = "Your email has been verified. You can now sign in.";
  modalIcon.classList.remove("is-loading");
  modalIcon.classList.add("is-success");
  modalIcon.textContent = "✓";
  modalStatus.textContent = "";
  resendButton.hidden = true;
  modalSigninButton.hidden = false;
  document.querySelector("#signin-email").value = email || "";
  window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);

  window.setTimeout(() => {
    if (modal.hidden) return;
    closeVerificationModal();
    document.querySelector("#account").scrollIntoView({ behavior: "smooth" });
    document.querySelector("#signin-email").focus({ preventScroll: true });
  }, 1800);
}

function moveToSignin() {
  closeVerificationModal();
  document.querySelector("#account").scrollIntoView({ behavior: "smooth" });
  document.querySelector("#signin-email").focus({ preventScroll: true });
}

if (!signupForm || !signinForm || !modal) {
  throw new Error("The authentication interface is missing required form elements.");
}

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  const setupMessage = "Authentication is not connected yet. Add your Supabase project URL and publishable key in src/auth-config.js to enable sign-up, email verification, Google/Apple sign-in and sign-in.";
  configStatus.textContent = setupMessage;
  signupStatus.textContent = "Account setup is temporarily unavailable until Supabase is configured.";
  signinStatus.textContent = "Sign-in is temporarily unavailable until Supabase is configured.";
  signupForm.querySelectorAll("button").forEach(button => { button.disabled = true; });
  signinForm.querySelectorAll("button").forEach(button => { button.disabled = true; });
} else {
  try {
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true
      }
    });

    configStatus.textContent = "";

    if (emailVerifiedReturn) showEmailVerifying();

    supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && emailVerifiedReturn && session?.user?.email_confirmed_at) {
        showEmailVerified(session.user.email);
      }
    });

    signupForm.addEventListener("submit", async event => {
      event.preventDefault();
      signupStatus.textContent = "";
      setFormBusy(signupForm, true);

      try {
        const formData = new FormData(signupForm);
        const { data, error } = await supabase.auth.signUp({
          email: formData.get("email"),
          password: formData.get("password"),
          options: {
            data: { full_name: formData.get("name") },
            emailRedirectTo: `${window.location.origin}${window.location.pathname}`
          }
        });

        if (error) throw error;
        if (!data.user) throw new Error("Supabase did not return a user. Please try again.");
        if (data.session) {
          signupStatus.textContent = "Account created, but email confirmation appears to be disabled. Enable email confirmations in Supabase Auth settings before using verified sign-up.";
          return;
        }

        openVerificationModal(data.user.email || formData.get("email"));
      } catch (error) {
        showAuthError(signupStatus, error);
      } finally {
        setFormBusy(signupForm, false);
      }
    });

    signinForm.addEventListener("submit", async event => {
      event.preventDefault();
      signinStatus.textContent = "";
      setFormBusy(signinForm, true);

      try {
        const formData = new FormData(signinForm);
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.get("email"),
          password: formData.get("password")
        });
        if (error) {
          if (error.code === "email_not_confirmed") {
            openVerificationModal(formData.get("email"));
          } else {
            throw error;
          }
          return;
        }

        signinStatus.textContent = `Signed in as ${data.user.email}.`;
      } catch (error) {
        showAuthError(signinStatus, error);
      } finally {
        setFormBusy(signinForm, false);
      }
    });

    resendButton.addEventListener("click", async () => {
      if (!pendingVerificationEmail) {
        modalStatus.textContent = "Enter your email address by signing up or signing in first.";
        return;
      }

      resendButton.disabled = true;
      modalIcon.classList.remove("is-success");
      modalIcon.classList.add("is-loading");
      modalIcon.textContent = "";
      modalTitle.textContent = "Sending verification link";
      modalMessage.textContent = `Sending a new verification email to ${pendingVerificationEmail}.`;
      modalStatus.textContent = "";

      try {
        const { error } = await supabase.auth.resend({
          type: "signup",
          email: pendingVerificationEmail,
          options: { emailRedirectTo: `${window.location.origin}${window.location.pathname}` }
        });
        if (error) throw error;

        modalIcon.classList.remove("is-loading");
        modalIcon.textContent = "✉";
        modalTitle.textContent = "Verification link sent";
        modalMessage.textContent = `Check ${pendingVerificationEmail} for the new link.`;
      } catch (error) {
        modalIcon.classList.remove("is-loading");
        modalIcon.textContent = "!";
        modalTitle.textContent = "Could not send the link";
        showAuthError(modalStatus, error);
      } finally {
        resendButton.disabled = false;
        resendButton.textContent = "Send another verification link";
      }
    });

    document.querySelectorAll("[data-oauth-provider]").forEach(button => {
      button.addEventListener("click", async () => {
        const provider = button.dataset.oauthProvider;
        button.disabled = true;
        signupStatus.textContent = `Connecting to ${provider === "apple" ? "Apple" : "Google"}…`;

        try {
          const { error } = await supabase.auth.signInWithOAuth({
            provider,
            options: { redirectTo: `${window.location.origin}${window.location.pathname}` }
          });
          if (error) throw error;
        } catch (error) {
          showAuthError(signupStatus, error);
          button.disabled = false;
        }
      });
    });
  } catch (error) {
    const setupMessage = `Could not connect to Supabase: ${error.message}`;
    configStatus.textContent = setupMessage;
    signupStatus.textContent = "Sign-up is unavailable. Check the Supabase project settings and network connection.";
    signinStatus.textContent = "Sign-in is unavailable. Check the Supabase project settings and network connection.";
    signupForm.querySelectorAll("button").forEach(button => { button.disabled = true; });
    signinForm.querySelectorAll("button").forEach(button => { button.disabled = true; });
  }
}

resendButton.addEventListener("click", () => {
  if (!supabase) modalStatus.textContent = "Configure Supabase in src/auth-config.js before requesting a verification link.";
});
modalSigninButton.addEventListener("click", moveToSignin);
modalCloseButton.addEventListener("click", closeVerificationModal);
modal.addEventListener("click", event => {
  if (event.target === modal) closeVerificationModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !modal.hidden) closeVerificationModal();
});
