"use strict";

// Mobile navigation
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Set minimum appointment date to today (local time)
const dateInput = document.querySelector("#date");

const today = new Date();
const localToday = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

dateInput.min = localToday;

// Automatically select a service from its service card
document.querySelectorAll("[data-service]").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelector("#service").value =
      link.dataset.service;
  });
});

// Reveal sections as visitors scroll
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(element => observer.observe(element));
} else {
  revealElements.forEach(element => element.classList.add("visible"));
}

// Appointment form validation
const bookingForm = document.querySelector("#booking-form");
const statusMessage = document.querySelector("#form-status");

bookingForm.addEventListener("submit", event => {
  event.preventDefault();
  statusMessage.textContent = "";

  if (!bookingForm.reportValidity()) return;

  const selectedDate = new Date(`${dateInput.value}T00:00:00`);
  const selectedDateString = [
    selectedDate.getFullYear(),
    String(selectedDate.getMonth() + 1).padStart(2, "0"),
    String(selectedDate.getDate()).padStart(2, "0")
  ].join("-");

  if (selectedDateString < localToday) {
    statusMessage.textContent = "Please choose a future date.";
    dateInput.focus();
    return;
  }

  statusMessage.textContent =
    "Your details are valid. Connect a booking backend to send and confirm this appointment request.";
});

// Footer year
document.querySelector("#year").textContent =
  new Date().getFullYear();
