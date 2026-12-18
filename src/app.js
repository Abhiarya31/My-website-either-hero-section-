"use strict";

export function initializeSiteInteractions() {
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuToggle && navigation) {
  const menuLabel = menuToggle.querySelector(".menu-toggle-label");

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    navigation.classList.toggle("is-open", isOpen);
    menuLabel.textContent = isOpen ? "Close" : "Menu";
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
      menuLabel.textContent = "Menu";
    });
  });
}

const bookingDate = document.querySelector("#booking-date");
if (bookingDate) {
  const now = new Date();
  bookingDate.min = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");
}

document.querySelectorAll("[data-service]").forEach(link => {
  link.addEventListener("click", () => {
    const serviceSelect = document.querySelector("#booking-service");
    if (serviceSelect) serviceSelect.value = link.dataset.service;
  });
});

function openEmailDraft(form, subject, statusElement) {
  if (!form.reportValidity()) return;

  const details = [...new FormData(form).entries()]
    .filter(([key]) => key !== "consent")
    .map(([key, value]) => `${key.replaceAll("-", " ")}: ${value}`)
    .join("\n");
  const mailto = `mailto:waspish_biters2@icloud.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(details)}`;

  statusElement.textContent = "Opening your email app with the details ready. Please send the email there.";
  window.location.href = mailto;
}

const bookingForm = document.querySelector("#booking-form");
const bookingStatus = document.querySelector("#booking-status");
if (bookingForm && bookingStatus) {
  bookingForm.addEventListener("submit", event => {
    event.preventDefault();
    openEmailDraft(bookingForm, "Photography appointment enquiry", bookingStatus);
  });
}

const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
if (contactForm && contactStatus) {
  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    openEmailDraft(contactForm, "Website contact enquiry", contactStatus);
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();
}
