import { type Car } from "@/data/cars";
import { type Lead } from "@/data/leads";
import { type Manager } from "@/data/managers";

/**
 * Production Data Repository Abstraction for Askar Auto.
 *
 * Currently, the static GitHub Pages showcase runs against browser `localStorage`
 * via `AppProvider`. When migrating to production traffic (Supabase + Vercel/Cloudflare),
 * point your server routes/actions at `SupabaseRestConfig` below using environment variables:
 *   - NEXT_PUBLIC_SUPABASE_URL
 *   - NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   - SUPABASE_SERVICE_ROLE_KEY (server-only!)
 *   - TELEGRAM_BOT_TOKEN & TELEGRAM_LEADS_CHAT_ID (server-only!)
 */

export interface AskarDataRepository {
  listCars(): Promise<Car[]>;
  saveCar(car: Car): Promise<Car>;
  deleteCar(carId: string): Promise<void>;
  listLeads(): Promise<Lead[]>;
  submitLead(lead: Omit<Lead, "id" | "code" | "status" | "createdAt">): Promise<Lead>;
  listManagers(): Promise<Manager[]>;
  getExchangeRate(): Promise<number>;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Formats a Telegram Bot HTML alert payload for new client leads (#REQ-...).
 * Invoke this strictly from a server-side API route / Supabase Edge Function.
 */
export function formatTelegramLeadMessage(lead: Lead): string {
  const typeLabel = lead.type === "sell" ? "🟢 Продажа авто" : "🔵 Подбор авто";
  const cityLabel =
    lead.city === "bishkek" ? "Бишкек" : lead.city === "osh" ? "Ош" : "Другой город";
  const subject =
    lead.type === "sell"
      ? `${lead.brand ?? ""} ${lead.model ?? ""}${lead.year ? `, ${lead.year}` : ""}`
      : lead.desiredCar ?? "—";
  const priceLine =
    lead.type === "sell" && lead.priceUsd
      ? `<b>Цена:</b> $${lead.priceUsd.toLocaleString("en-US")}`
      : lead.budgetRange
      ? `<b>Бюджет:</b> ${lead.budgetRange}`
      : "";

  return [
    `<b>${typeLabel} · ${lead.code}</b>`,
    `<b>Запрос:</b> ${subject}`,
    priceLine,
    `<b>Город:</b> ${cityLabel}`,
    `<b>Клиент:</b> ${lead.name} (${lead.phone})`,
    `<b>Связь:</b> ${lead.contactMethod === "whatsapp" ? "WhatsApp" : "Звонок"}`,
    lead.comment ? `<b>Комментарий:</b> ${lead.comment}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
