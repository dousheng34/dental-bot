// Чистая логика формы записи (без DOM) — удобно тестировать.
export function normalizePhone(raw) {
  return String(raw ?? "").replace(/[^\d+]/g, "");
}

export function validate(values) {
  const errors = {};
  const name = String(values.name ?? "").trim();
  if (name.length < 2) errors.name = "Введите имя (минимум 2 символа).";
  else if (name.length > 80) errors.name = "Имя слишком длинное.";

  const digits = normalizePhone(values.phone).replace(/\D/g, "");
  if (!digits) errors.phone = "Введите номер телефона.";
  else if (digits.length < 10 || digits.length > 15) errors.phone = "Проверьте номер: должно быть от 10 до 15 цифр.";

  if (!values.service) errors.service = "Выберите услугу.";
  if (!values.consent) errors.consent = "Нужно согласие на обработку данных.";
  return errors;
}

export function isDemoMode(config) {
  return !config?.form?.endpoint;
}

// Возвращает { status: 'demo' | 'sent' | 'error', message }.
export async function submitBooking(values, config, fetchImpl = globalThis.fetch) {
  if (isDemoMode(config)) {
    return { status: "demo", message: "Демо-режим: сервер приёма заявок не подключён. Заявка НЕ отправлена и не сохранена." };
  }
  try {
    const res = await fetchImpl(config.form.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(values.name).trim(),
        phone: normalizePhone(values.phone),
        service: values.service,
        comment: String(values.comment ?? "").trim(),
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { status: "sent", message: "Заявка отправлена. Клиника свяжется с вами — запись пока не подтверждена." };
  } catch {
    return { status: "error", message: "Не удалось отправить заявку. Попробуйте ещё раз или позвоните в клинику." };
  }
}
