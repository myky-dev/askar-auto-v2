import { type Car } from "@/data/cars";
import { type Lead } from "@/data/leads";

function escapeCsvCell(value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null) return "";
  let str = String(value);
  // Protect against CSV / Excel Formula Injection (OWASP)
  const trimmed = str.trimStart();
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    str = `'${str}`;
  }
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCsv(headers: string[], rows: Array<Array<string | number | boolean | undefined | null>>): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}

export function exportCarsCsv(cars: Car[]): string {
  const headers = [
    "Лот",
    "Марка",
    "Модель",
    "Год",
    "Цена (USD)",
    "Статус",
    "Страна",
    "Локация",
    "Двигатель",
    "КПП",
    "Привод",
    "Пробег (км)",
    "Цвет",
    "Растаможен",
    "VIN",
    "Менеджер ID",
  ];
  const rows = cars.map((c) => [
    c.lot,
    c.brand,
    c.model,
    c.year,
    c.priceUsd,
    c.status,
    c.origin,
    c.location,
    c.engineRu,
    c.transmissionRu,
    c.driveRu,
    c.mileageKm,
    c.colorRu,
    c.customsCleared ? "Да" : "Нет",
    c.vin,
    c.managerId,
  ]);
  return buildCsv(headers, rows);
}

export function exportLeadsCsv(leads: Lead[]): string {
  const headers = [
    "Код",
    "Тип",
    "Статус",
    "Дата",
    "Имя",
    "Телефон",
    "Способ связи",
    "Город",
    "Авто / Запрос",
    "Год",
    "Цена / Бюджет",
    "Пробег (км)",
    "Комментарий клиента",
    "Заметка менеджера",
    "Опубликованный лот ID",
  ];
  const rows = leads.map((l) => [
    l.code,
    l.type === "sell" ? "Продажа" : "Подбор",
    l.status,
    l.createdAt,
    l.name,
    l.phone,
    l.contactMethod === "whatsapp" ? "WhatsApp" : "Звонок",
    l.city,
    l.type === "sell" ? `${l.brand ?? ""} ${l.model ?? ""}`.trim() : l.desiredCar ?? "",
    l.year ?? "",
    l.type === "sell" ? l.priceUsd ?? "" : l.budgetRange ?? "",
    l.mileageKm ?? "",
    l.comment ?? "",
    l.managerNote ?? "",
    l.publishedCarId ?? "",
  ]);
  return buildCsv(headers, rows);
}

export function downloadCsvFile(csv: string, filename: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
