import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validate, submitBooking, isDemoMode } from "../site/js/form.js";
import { config } from "../site/js/config.js";

const ok = { name: "Анна", phone: "+7 900 123-45-67", service: "Консультация и осмотр", consent: true };

test("валидные данные проходят", () => assert.deepEqual(validate(ok), {}));
test("пустая форма даёт ошибки по всем обязательным полям", () =>
  assert.deepEqual(Object.keys(validate({})).sort(), ["consent", "name", "phone", "service"]));
test("короткий телефон отклоняется", () => assert.ok(validate({ ...ok, phone: "123" }).phone));
test("без согласия отклоняется", () => assert.ok(validate({ ...ok, consent: false }).consent));

test("по умолчанию демо-режим: сеть не используется и «отправлено» не заявляется", async () => {
  assert.ok(isDemoMode(config));
  let called = false;
  const r = await submitBooking(ok, config, () => { called = true; });
  assert.equal(r.status, "demo");
  assert.equal(called, false);
  assert.match(r.message, /НЕ отправлена/);
});

test("с endpoint отправляет только имя, телефон, услугу и комментарий", async () => {
  let body;
  const cfg = { form: { endpoint: "https://example.test/x" } };
  const r = await submitBooking({ ...ok, extra: "secret" }, cfg, async (_u, o) => { body = JSON.parse(o.body); return { ok: true }; });
  assert.equal(r.status, "sent");
  assert.deepEqual(Object.keys(body).sort(), ["comment", "name", "phone", "service"]);
});

test("ошибка сервера даёт состояние error", async () => {
  const r = await submitBooking(ok, { form: { endpoint: "https://e.test" } }, async () => ({ ok: false, status: 500 }));
  assert.equal(r.status, "error");
});

test("страница содержит ключевые разделы и форму", async () => {
  const html = await readFile(new URL("../site/index.html", import.meta.url), "utf8");
  for (const id of ["services", "prices", "about", "booking", "contacts", "booking-form"]) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /<html lang="ru">/);
});
