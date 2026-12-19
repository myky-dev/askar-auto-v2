export type Manager = {
  id: "askar" | "timur" | "nurlan";
  name: string;
  nameKg: string;
  role: string;
  roleKg: string;
  branch: "bishkek" | "osh";
  phone: string; // display format
  digits: string; // normalized 9-digit local subscriber number
  whatsapp: string; // full digits with country code
  avatar: string;
};

export const OFFICIAL_MANAGERS: Manager[] = [
  {
    id: "askar",
    name: "Аскар Токтогулов",
    nameKg: "Аскар Токтогулов",
    role: "Руководитель • Авто из Дубая и Кореи",
    roleKg: "Жетекчи • Дубай жана Корея унаалары",
    branch: "bishkek",
    phone: "+996 555 880 011",
    digits: "555880011",
    whatsapp: "996555880011",
    avatar: "/images/managers/askar.webp",
  },
  {
    id: "timur",
    name: "Тимур Абдыкеримов",
    nameKg: "Тимур Абдыкеримов",
    role: "Старший менеджер • США и Китай",
    roleKg: "Улук менеджер • АКШ жана Кытай",
    branch: "bishkek",
    phone: "+996 700 880 022",
    digits: "700880022",
    whatsapp: "996700880022",
    avatar: "/images/managers/timur.webp",
  },
  {
    id: "nurlan",
    name: "Нурлан Сыдыков",
    nameKg: "Нурлан Сыдыков",
    role: "Директор филиала • Южный регион",
    roleKg: "Филиал директору • Түштүк аймак",
    branch: "osh",
    phone: "+996 770 880 033",
    digits: "770880033",
    whatsapp: "996770880033",
    avatar: "/images/managers/nurlan.webp",
  },
];

export const DEMO_OFFICIAL_PHONE = "+996 555 880 011";
export const DEMO_FAKE_PHONE = "+996 500 123 456";

export function normalizePhoneDigits(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length >= 9) {
    return digits.slice(-9);
  }
  return digits;
}

export function verifyOfficialPhone(input: string): Manager | null {
  const normalized = normalizePhoneDigits(input);
  if (normalized.length < 9) return null;
  return OFFICIAL_MANAGERS.find((m) => m.digits === normalized) ?? null;
}

export function getManagerById(id: Manager["id"]): Manager {
  return OFFICIAL_MANAGERS.find((m) => m.id === id) ?? OFFICIAL_MANAGERS[0];
}
