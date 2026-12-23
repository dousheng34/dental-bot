import { config } from "./config.js";
import { validate, submitBooking, isDemoMode } from "./form.js";

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...kids);
  return n;
};
const fmtPrice = (p) => (p == null ? "по запросу" : `${p.toLocaleString("ru-RU")} ${config.currency}`);

document.title = `${config.clinic.name} — стоматология`;
for (const n of document.querySelectorAll("[data-clinic-name]")) n.textContent = config.clinic.name;
$("#tagline").textContent = config.clinic.tagline;
$("#demo-banner").hidden = !config.demo;

$("#services-list").append(...config.services.map((s) =>
  el("li", { class: "card" }, el("h3", {}, s.title), el("p", {}, s.text))));

$("#price-body").append(...config.prices.map((p) =>
  el("tr", {}, el("th", { scope: "row" }, p.name), el("td", {}, fmtPrice(p.price)))));
$("#prices-note").textContent = config.pricesNote;

$("#about-text").append(...config.clinic.about.map((t) => el("p", {}, t)));
$("#facts").append(...config.clinic.facts.map((f) =>
  el("div", {}, el("dt", {}, f.value), el("dd", {}, f.label))));
if (config.clinic.license) $("#license").textContent = config.clinic.license;
else $("#license").hidden = true;

const c = config.contacts;
const contactItems = [["Адрес", c.address], ["Часы работы", c.hours]];
const list = $("#contact-list");
for (const [k, v] of contactItems) if (v) list.append(el("div", {}, el("dt", {}, k), el("dd", {}, v)));
if (c.phone) list.append(el("div", {}, el("dt", {}, "Телефон"),
  el("dd", {}, el("a", { href: `tel:${c.phone.replace(/[^\d+]/g, "")}` }, c.phone))));
if (c.email) list.append(el("div", {}, el("dt", {}, "Email"), el("dd", {}, el("a", { href: `mailto:${c.email}` }, c.email))));
if (c.mapUrl) list.append(el("div", {}, el("dt", {}, "Карта"), el("dd", {}, el("a", { href: c.mapUrl, rel: "noopener" }, "Открыть карту"))));

// Форма
const form = $("#booking-form");
const status = $("#form-status");
$("#consent-text").textContent = config.form.consentText;
$("#service").append(...config.services.map((s) => el("option", { value: s.title }, s.title)));
$("#mode-note").textContent = isDemoMode(config)
  ? "Демо-режим: форма проверяет данные, но ничего не отправляет и не сохраняет."
  : "Заявка будет отправлена в клинику. Не указывайте медицинские сведения.";

const fields = ["name", "phone", "service", "consent"];
function show(errors) {
  for (const f of fields) {
    const input = $(`#${f}`), msg = $(`#${f}-error`);
    msg.textContent = errors[f] ?? "";
    if (errors[f]) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
  }
}
function values() {
  return { name: form.name.value, phone: form.phone.value, service: form.service.value,
    comment: form.comment.value, consent: form.consent.checked };
}
form.addEventListener("input", () => { if (status.dataset.state === "error") status.textContent = ""; });
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const v = values(), errors = validate(v);
  show(errors);
  const first = fields.find((f) => errors[f]);
  if (first) {
    status.dataset.state = "error";
    status.textContent = "Исправьте отмеченные поля.";
    $(`#${first}`).focus();
    return;
  }
  const btn = $("#submit");
  btn.disabled = true; status.dataset.state = "loading"; status.textContent = "Отправка…";
  const r = await submitBooking(v, config);
  btn.disabled = false;
  status.dataset.state = r.status;
  status.textContent = r.message;
  if (r.status === "sent") form.reset();
});

// Мобильное меню
const toggle = $("#nav-toggle"), nav = $("#nav");
toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") !== "true";
  toggle.setAttribute("aria-expanded", String(open));
  nav.dataset.open = String(open);
});
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) { toggle.setAttribute("aria-expanded", "false"); nav.dataset.open = "false"; }
});
$("#year").textContent = new Date().getFullYear();
