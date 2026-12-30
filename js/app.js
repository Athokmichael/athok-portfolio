const toggle = document.querySelector("[data-menu]");
const nav = document.querySelector("[data-links]");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  const next = contactForm.querySelector('input[name="_next"]');
  if (next) {
    next.value = `${window.location.origin}${window.location.pathname}?sent=1`;
  }
  if (new URLSearchParams(window.location.search).get("sent") === "1") {
    const note = document.querySelector("[data-form-note]");
    if (note) note.hidden = false;
  }
}

document.querySelectorAll(".interest").forEach((card) => {
  card.addEventListener("click", () => {
    const open = card.getAttribute("aria-expanded") === "true";
    document.querySelectorAll(".interest").forEach((other) => other.setAttribute("aria-expanded", "false"));
    card.setAttribute("aria-expanded", String(!open));
  });
});
