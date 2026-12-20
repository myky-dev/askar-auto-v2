import { type OriginCountry } from "./cars";

export type LeadType = "sell" | "buy";
export type LeadStatus = "new" | "in_progress" | "published" | "closed";
export type ContactMethod = "call" | "whatsapp";
export type LeadCity = "bishkek" | "osh" | "other";

export type Lead = {
  id: string;
  code: string;
  type: LeadType;
  status: LeadStatus;
  createdAt: string; // ISO string
  name: string;
  phone: string;
  contactMethod: ContactMethod;
  city: LeadCity;
  // Sell fields
  brand?: string;
  model?: string;
  year?: number;
  priceUsd?: number;
  mileageKm?: number;
  photos?: string[];
  // Buy fields
  desiredCar?: string;
  origin?: OriginCountry | "any" | "local";
  budgetRange?: string;
  // Common
  comment?: string;
  managerNote?: string;
  publishedCarId?: string;
};

export const INITIAL_LEADS: Lead[] = [
  {
    id: "lead-201",
    code: "#REQ-201",
    type: "sell",
    status: "new",
    createdAt: "2026-12-20T08:40:00+06:00",
    name: "Азамат Касымов",
    phone: "+996 550 245 810",
    contactMethod: "whatsapp",
    city: "bishkek",
    brand: "Toyota",
    model: "Camry 70",
    year: 2020,
    priceUsd: 18900,
    mileageKm: 74000,
    comment: "Один владелец в КР, без окрасов, 2 комплекта резины. Готов к осмотру сегодня.",
  },
  {
    id: "lead-202",
    code: "#REQ-202",
    type: "buy",
    status: "new",
    createdAt: "2026-12-20T09:05:00+06:00",
    name: "Эльмира Токтосунова",
    phone: "+996 707 612 340",
    contactMethod: "call",
    city: "bishkek",
    desiredCar: "Hyundai Palisade Calligraphy, 2022–2023",
    origin: "korea",
    budgetRange: "$35 000 – $55 000",
    comment: "Нужен светлый салон, 7 мест, дизель 2.2. Сроки до 30 дней.",
  },
  {
    id: "lead-203",
    code: "#REQ-203",
    type: "sell",
    status: "in_progress",
    createdAt: "2026-12-19T17:15:00+06:00",
    name: "Бекзат Мамытов",
    phone: "+996 772 318 905",
    contactMethod: "call",
    city: "osh",
    brand: "Kia",
    model: "K5",
    year: 2022,
    priceUsd: 19400,
    mileageKm: 48000,
    comment: "Корейская сборка, растаможена, находится в Оше. Созвонились, жду фото салона.",
    managerNote: "Созвонились, ждём доп. фото салона и ПТС до 18:00.",
  },
];

export const LEAD_BUDGET_RANGES = [
  "до $20 000",
  "$20 000 – $35 000",
  "$35 000 – $55 000",
  "$55 000+",
] as const;

export function formatLeadTime(iso: string, lang: "ru" | "kg" = "ru"): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString(lang === "kg" ? "ru-RU" : "ru-RU", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function cleanPhoneHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0") && digits.length === 10) {
    return `996${digits.slice(1)}`;
  }
  return digits;
}
