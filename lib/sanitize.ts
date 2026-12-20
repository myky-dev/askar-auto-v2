import { type Car, type CarLocation, type CarStatus, type OriginCountry } from "@/data/cars";
import { type ContactMethod, type Lead, type LeadCity, type LeadStatus, type LeadType } from "@/data/leads";
import { type Manager } from "@/data/managers";

/**
 * Central input bounds & validation constants for Askar Auto.
 * Every numeric filter, form field, URL param, and JSON backup import
 * passes through these limits to block negative numbers, NaN/Infinity,
 * prototype pollution, XSS schemes, and oversized payloads.
 */
export const LIMITS = {
  FILTER_PRICE: { min: 10000, max: 100000, hardMax: 500000, step: 500 },
  FILTER_YEAR: { min: 2015, max: 2026, hardMin: 1995, hardMax: 2027 },
  FILTER_MILEAGE: { min: 0, max: 200000, hardMax: 1500000, step: 5000 },
  CAR_PRICE: { min: 1000, max: 500000 },
  EXCHANGE_RATE: { min: 40, max: 250 },
  ETA_DAYS: { min: 1, max: 180 },
  MAX_SEARCH_LEN: 80,
  MAX_SHORT_TEXT: 80,
  MAX_LONG_TEXT: 600,
  MAX_IMAGE_BYTES: 10 * 1024 * 1024, // 10 MB before compression
  MAX_BACKUP_BYTES: 5 * 1024 * 1024, // 5 MB JSON import limit
} as const;

const VALID_STATUSES = new Set<CarStatus>(["available", "in_transit", "reserved", "sold"]);
const VALID_ORIGINS = new Set<OriginCountry>(["dubai", "korea", "usa", "china"]);
const VALID_LOCATIONS = new Set<CarLocation>(["bishkek", "osh", "in_transit"]);
const VALID_LEAD_TYPES = new Set<LeadType>(["sell", "buy"]);
const VALID_LEAD_STATUSES = new Set<LeadStatus>(["new", "in_progress", "published", "closed"]);
const VALID_CONTACT = new Set<ContactMethod>(["call", "whatsapp"]);
const VALID_CITIES = new Set<LeadCity>(["bishkek", "osh", "other"]);
const VALID_BRANCHES = new Set<"bishkek" | "osh">(["bishkek", "osh"]);

/** Strips everything except ASCII digits 0-9 (blocks `-`, `+`, `e`, `.`, letters). */
export function sanitizeDigits(raw: string | number | null | undefined, maxDigits = 7): string {
  if (raw === null || raw === undefined) return "";
  return String(raw).replace(/[^0-9]/g, "").slice(0, maxDigits);
}

/** Allows strictly non-negative decimal input (digits + single dot/comma). */
export function sanitizeDecimal(raw: string | number | null | undefined, maxLen = 6): string {
  if (raw === null || raw === undefined) return "";
  const cleaned = String(raw).replace(/,/g, ".").replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 1) return cleaned.slice(0, maxLen);
  return `${parts[0]}.${parts.slice(1).join("")}`.slice(0, maxLen);
}

export function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function parseSafeInt(
  raw: string | number | null | undefined,
  min: number,
  max: number,
  fallback: number
): number {
  if (raw === null || raw === undefined || raw === "") return fallback;
  if (typeof raw === "number") return clampInt(raw, min, max, fallback);
  const str = String(raw).trim();
  // Reject explicit negative values or non-numeric strings cleanly
  if (str.startsWith("-") || !/^\d+$/.test(str.replace(/[\s\u00a0\u202f]/g, ""))) {
    const digits = sanitizeDigits(str, 10);
    if (!digits) return fallback;
    // If string had leading minus, return min bound instead of wrapping or turning positive silently
    return str.startsWith("-") ? min : clampInt(Number(digits), min, max, fallback);
  }
  const num = Number(str.replace(/[\s\u00a0\u202f]/g, ""));
  return clampInt(num, min, max, fallback);
}

export function normalizeRange(
  minVal: number,
  maxVal: number,
  hardMin: number,
  hardMax: number
): [number, number] {
  const a = clampInt(minVal, hardMin, hardMax, hardMin);
  const b = clampInt(maxVal, hardMin, hardMax, hardMax);
  return a <= b ? [a, b] : [b, a];
}

/**
 * Strips ASCII control chars and invisible Unicode BiDi/zero-width spoof characters,
 * collapses redundant whitespace, trims, and enforces maxLen.
 */
export function sanitizeText(raw: string | undefined | null, maxLen: number = LIMITS.MAX_SHORT_TEXT): string {
  if (!raw) return "";
  return String(raw)
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/** ISO-3779 VIN sanitizer: uppercase A-H, J-N, P, R-Z, 0-9, max 17 chars. */
export function sanitizeVin(raw: string | undefined | null): string {
  if (!raw) return "";
  return String(raw)
    .toUpperCase()
    .replace(/[^A-HJ-NPR-Z0-9]/g, "")
    .slice(0, 17);
}

/** Allows strictly phone characters `+\d\s()-`, max 24 chars. */
export function sanitizePhone(raw: string | undefined | null): string {
  if (!raw) return "";
  return String(raw)
    .replace(/[^+\d\s()-]/g, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, 24);
}

/**
 * Strictly validates image URLs:
 * - Local relative `/images/...` paths (no `..` traversal)
 * - Raster base64 data URLs (`jpeg`, `jpg`, `png`, `webp`)
 * Explicitly blocks `javascript:`, `data:image/svg+xml`, `data:text/html`, and arbitrary remote URLs.
 */
export function isSafeImageSrc(src: unknown): src is string {
  if (typeof src !== "string") return false;
  const s = src.trim();
  if (!s) return false;
  if (s.startsWith("/images/") && !s.includes("..") && !s.includes("\\")) {
    return /^\/images\/[a-zA-Z0-9/_.-]+\.(webp|jpg|jpeg|png)$/.test(s);
  }
  return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
}

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function safeJsonParse(raw: string): unknown {
  return JSON.parse(raw, (key, value) => {
    if (DANGEROUS_KEYS.has(key)) return undefined;
    return value;
  });
}

function sanitizeCarRecord(raw: unknown): Car | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = sanitizeText(String(r.id ?? ""), 64).replace(/[^a-zA-Z0-9_-]/g, "");
  const brand = sanitizeText(String(r.brand ?? ""), 40);
  const model = sanitizeText(String(r.model ?? ""), 60);
  if (!id || !brand || !model) return null;

  const status = VALID_STATUSES.has(r.status as CarStatus)
    ? (r.status as CarStatus)
    : "available";
  const origin = VALID_ORIGINS.has(r.origin as OriginCountry)
    ? (r.origin as OriginCountry)
    : "dubai";
  const location = VALID_LOCATIONS.has(r.location as CarLocation)
    ? (r.location as CarLocation)
    : status === "in_transit"
    ? "in_transit"
    : "bishkek";

  const images = Array.isArray(r.images)
    ? r.images.filter(isSafeImageSrc).slice(0, 8)
    : [];

  return {
    id,
    lot: sanitizeText(String(r.lot ?? "#AA-0000"), 16) || "#AA-0000",
    brand,
    model,
    year: clampInt(Number(r.year), LIMITS.FILTER_YEAR.hardMin, LIMITS.FILTER_YEAR.hardMax, 2023),
    priceUsd: clampInt(Number(r.priceUsd), LIMITS.CAR_PRICE.min, LIMITS.CAR_PRICE.max, 20000),
    status,
    origin,
    location,
    engineRu: sanitizeText(String(r.engineRu ?? "2.5 Бензин"), 48),
    engineKg: sanitizeText(String(r.engineKg ?? r.engineRu ?? "2.5 Бензин"), 48),
    transmissionRu: sanitizeText(String(r.transmissionRu ?? "Автомат"), 48),
    transmissionKg: sanitizeText(String(r.transmissionKg ?? r.transmissionRu ?? "Автомат"), 48),
    driveRu: sanitizeText(String(r.driveRu ?? "Передний"), 36),
    driveKg: sanitizeText(String(r.driveKg ?? "Алдыңкы"), 36),
    mileageKm: clampInt(Number(r.mileageKm), 0, LIMITS.FILTER_MILEAGE.hardMax, 0),
    colorRu: sanitizeText(String(r.colorRu ?? "Белый"), 40),
    colorKg: sanitizeText(String(r.colorKg ?? "Ак"), 40),
    customsCleared: Boolean(r.customsCleared),
    vin: sanitizeVin(String(r.vin ?? "")) || "JT1AA24KG8000000",
    expertNoteRu: sanitizeText(String(r.expertNoteRu ?? ""), LIMITS.MAX_LONG_TEXT),
    expertNoteKg: sanitizeText(String(r.expertNoteKg ?? ""), LIMITS.MAX_LONG_TEXT),
    managerId: sanitizeText(String(r.managerId ?? "askar"), 40).replace(/[^a-zA-Z0-9_-]/g, "") || "askar",
    images: images.length > 0 ? images : ["/images/cars/camry-75/front.webp"],
    createdOrder: clampInt(Number(r.createdOrder), 0, 1_000_000, 1),
    transit:
      status === "in_transit" && r.transit && typeof r.transit === "object"
        ? {
            step: clampInt(Number((r.transit as Record<string, unknown>).step), 0, 3, 2) as 0 | 1 | 2 | 3,
            progress: clampInt(Number((r.transit as Record<string, unknown>).progress), 0, 100, 50),
            etaDays: clampInt(Number((r.transit as Record<string, unknown>).etaDays), 1, LIMITS.ETA_DAYS.max, 10),
            etaDateRu: sanitizeText(String((r.transit as Record<string, unknown>).etaDateRu ?? "30 дек"), 24),
            etaDateKg: sanitizeText(String((r.transit as Record<string, unknown>).etaDateKg ?? "30-дек"), 24),
            destination:
              (r.transit as Record<string, unknown>).destination === "osh" ? "osh" : "bishkek",
            currentPointRu: sanitizeText(String((r.transit as Record<string, unknown>).currentPointRu ?? "В пути в КР"), 80),
            currentPointKg: sanitizeText(String((r.transit as Record<string, unknown>).currentPointKg ?? "КРга жолдо"), 80),
          }
        : undefined,
  };
}

function sanitizeLeadRecord(raw: unknown): Lead | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = sanitizeText(String(r.id ?? ""), 64).replace(/[^a-zA-Z0-9_-]/g, "");
  const name = sanitizeText(String(r.name ?? ""), 64);
  const phone = sanitizePhone(String(r.phone ?? ""));
  if (!id || !name || !phone) return null;

  return {
    id,
    code: sanitizeText(String(r.code ?? "#REQ-000"), 16),
    type: VALID_LEAD_TYPES.has(r.type as LeadType) ? (r.type as LeadType) : "sell",
    status: VALID_LEAD_STATUSES.has(r.status as LeadStatus) ? (r.status as LeadStatus) : "new",
    createdAt: sanitizeText(String(r.createdAt ?? new Date().toISOString()), 40),
    name,
    phone,
    contactMethod: VALID_CONTACT.has(r.contactMethod as ContactMethod)
      ? (r.contactMethod as ContactMethod)
      : "whatsapp",
    city: VALID_CITIES.has(r.city as LeadCity) ? (r.city as LeadCity) : "bishkek",
    brand: r.brand ? sanitizeText(String(r.brand), 40) : undefined,
    model: r.model ? sanitizeText(String(r.model), 60) : undefined,
    year:
      r.year !== undefined
        ? clampInt(Number(r.year), LIMITS.FILTER_YEAR.hardMin, LIMITS.FILTER_YEAR.hardMax, 2022)
        : undefined,
    priceUsd:
      r.priceUsd !== undefined
        ? clampInt(Number(r.priceUsd), LIMITS.CAR_PRICE.min, LIMITS.CAR_PRICE.max, 20000)
        : undefined,
    mileageKm:
      r.mileageKm !== undefined
        ? clampInt(Number(r.mileageKm), 0, LIMITS.FILTER_MILEAGE.hardMax, 0)
        : undefined,
    photos: Array.isArray(r.photos) ? r.photos.filter(isSafeImageSrc).slice(0, 3) : undefined,
    desiredCar: r.desiredCar ? sanitizeText(String(r.desiredCar), 100) : undefined,
    origin: r.origin ? (sanitizeText(String(r.origin), 16) as Lead["origin"]) : undefined,
    budgetRange: r.budgetRange ? sanitizeText(String(r.budgetRange), 64) : undefined,
    comment: r.comment ? sanitizeText(String(r.comment), LIMITS.MAX_LONG_TEXT) : undefined,
    managerNote: r.managerNote ? sanitizeText(String(r.managerNote), LIMITS.MAX_LONG_TEXT) : undefined,
    publishedCarId: r.publishedCarId
      ? sanitizeText(String(r.publishedCarId), 64).replace(/[^a-zA-Z0-9_-]/g, "")
      : undefined,
  };
}

function sanitizeManagerRecord(raw: unknown): Manager | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = sanitizeText(String(r.id ?? ""), 48).replace(/[^a-zA-Z0-9_-]/g, "");
  const name = sanitizeText(String(r.name ?? ""), 64);
  const phone = sanitizePhone(String(r.phone ?? ""));
  const digits = phone.replace(/\D/g, "");
  if (!id || !name || digits.length < 7) return null;

  return {
    id,
    name,
    nameKg: sanitizeText(String(r.nameKg ?? name), 64) || name,
    role: sanitizeText(String(r.role ?? "Менеджер"), 64),
    roleKg: sanitizeText(String(r.roleKg ?? r.role ?? "Менеджер"), 64),
    branch: VALID_BRANCHES.has(r.branch as "bishkek" | "osh")
      ? (r.branch as "bishkek" | "osh")
      : "bishkek",
    phone,
    digits: digits.slice(-9),
    whatsapp: digits.startsWith("0") && digits.length === 10 ? `996${digits.slice(1)}` : digits,
    avatar: isSafeImageSrc(r.avatar) ? r.avatar : "/images/managers/askar.webp",
  };
}

export function sanitizeBackupJson(rawText: string): {
  cars?: Car[];
  leads?: Lead[];
  managers?: Manager[];
  exchangeRate?: number;
} | null {
  if (!rawText || rawText.length > LIMITS.MAX_BACKUP_BYTES) return null;
  try {
    const parsed = safeJsonParse(rawText);
    if (!parsed || typeof parsed !== "object") return null;
    const obj = parsed as Record<string, unknown>;

    const result: {
      cars?: Car[];
      leads?: Lead[];
      managers?: Manager[];
      exchangeRate?: number;
    } = {};

    if (Array.isArray(obj.cars)) {
      const cleanCars = obj.cars.map(sanitizeCarRecord).filter((c): c is Car => c !== null);
      if (cleanCars.length > 0) result.cars = cleanCars.slice(0, 500);
    }
    if (Array.isArray(obj.leads)) {
      result.leads = obj.leads
        .map(sanitizeLeadRecord)
        .filter((l): l is Lead => l !== null)
        .slice(0, 1000);
    }
    if (Array.isArray(obj.managers)) {
      const cleanManagers = obj.managers
        .map(sanitizeManagerRecord)
        .filter((m): m is Manager => m !== null);
      if (cleanManagers.length > 0) result.managers = cleanManagers.slice(0, 50);
    }
    if (typeof obj.exchangeRate === "number" && Number.isFinite(obj.exchangeRate)) {
      if (
        obj.exchangeRate >= LIMITS.EXCHANGE_RATE.min &&
        obj.exchangeRate <= LIMITS.EXCHANGE_RATE.max
      ) {
        result.exchangeRate = Math.round(obj.exchangeRate * 100) / 100;
      }
    }

    return Object.keys(result).length > 0 ? result : null;
  } catch {
    return null;
  }
}
