export type AdminRole = "owner" | "manager";

export type AdminAccount = {
  username: string;
  passwordHash: string; // SHA-256 hex (demo only — real auth runs on Supabase/Backend!)
  displayName: string;
  role: AdminRole;
  branch: "bishkek" | "osh" | "all";
};

export type AdminSession = {
  username: string;
  displayName: string;
  role: AdminRole;
  branch: "bishkek" | "osh" | "all";
  signedInAt: string;
};

export type AuditEntry = {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
};

const SESSION_KEY = "askar_auto_admin_session_v2";
const LOGIN_FAIL_KEY = "askar_auto_login_failures_v2";
const LEAD_COOLDOWN_KEY = "askar_auto_lead_last_submit_v2";
const COOLDOWN_MS = 10_000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000; // 30 seconds after 5 failed attempts

export function checkLoginLockout(): { locked: boolean; remainingSec: number } {
  try {
    const raw = sessionStorage.getItem(LOGIN_FAIL_KEY);
    if (!raw) return { locked: false, remainingSec: 0 };
    const state = JSON.parse(raw) as { count?: number; lockedUntil?: number };
    const until = Number(state.lockedUntil || 0);
    if (until > Date.now()) {
      return { locked: true, remainingSec: Math.ceil((until - Date.now()) / 1000) };
    }
    if (until > 0) {
      sessionStorage.removeItem(LOGIN_FAIL_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return { locked: false, remainingSec: 0 };
}

export function recordFailedLogin(): { locked: boolean; remainingSec: number; attemptsLeft: number } {
  try {
    const raw = sessionStorage.getItem(LOGIN_FAIL_KEY);
    const prev = raw ? (JSON.parse(raw) as { count?: number; lockedUntil?: number }) : {};
    const count = (Number(prev.count) || 0) + 1;
    if (count >= MAX_LOGIN_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCKOUT_MS;
      sessionStorage.setItem(LOGIN_FAIL_KEY, JSON.stringify({ count, lockedUntil }));
      return { locked: true, remainingSec: Math.ceil(LOCKOUT_MS / 1000), attemptsLeft: 0 };
    }
    sessionStorage.setItem(LOGIN_FAIL_KEY, JSON.stringify({ count, lockedUntil: 0 }));
    return { locked: false, remainingSec: 0, attemptsLeft: MAX_LOGIN_ATTEMPTS - count };
  } catch {
    return { locked: false, remainingSec: 0, attemptsLeft: MAX_LOGIN_ATTEMPTS };
  }
}

export function resetLoginFailures(): void {
  try {
    sessionStorage.removeItem(LOGIN_FAIL_KEY);
  } catch {
    // ignore
  }
}

/**
 * Demo credentials (for showcase only — in production, replace with
 * Supabase Auth / server-side HttpOnly session cookies + 2FA).
 * - askar / askar2026 (Owner, Bishkek & Osh)
 * - timur / timur2026 (Senior Manager, Bishkek)
 * - osh / osh2026     (Branch Director, Osh)
 */
const DEMO_PASSWORDS: Record<string, { displayName: string; role: AdminRole; branch: "bishkek" | "osh" | "all"; pass: string }> = {
  askar: {
    displayName: "Аскар Токтогулов",
    role: "owner",
    branch: "all",
    pass: "askar2026",
  },
  timur: {
    displayName: "Тимур Абдыкеримов",
    role: "manager",
    branch: "bishkek",
    pass: "timur2026",
  },
  osh: {
    displayName: "Нурлан Сыдыков",
    role: "manager",
    branch: "osh",
    pass: "osh2026",
  },
};

export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(input)
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return input;
}

export async function authenticateAdmin(
  username: string,
  password: string
): Promise<AdminSession | null> {
  const key = username.trim().toLowerCase();
  const account = DEMO_PASSWORDS[key];
  if (!account) return null;
  const inputHash = await sha256Hex(password);
  const expectedHash = await sha256Hex(account.pass);
  if (inputHash !== expectedHash) return null;
  return {
    username: key,
    displayName: account.displayName,
    role: account.role,
    branch: account.branch,
    signedInAt: new Date().toISOString(),
  };
}

export function saveAdminSession(session: AdminSession): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function loadAdminSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (!parsed || !parsed.username || !parsed.displayName || !parsed.role) {
      return null;
    }
    const signedAt = Date.parse(parsed.signedInAt || "");
    if (!Number.isFinite(signedAt) || Date.now() - signedAt > SESSION_TTL_MS) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearAdminSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function isValidKgPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
}

export function canSubmitLead(): { ok: boolean; waitSec: number } {
  try {
    const last = Number(localStorage.getItem(LEAD_COOLDOWN_KEY) || 0);
    const elapsed = Date.now() - last;
    if (elapsed < COOLDOWN_MS) {
      return { ok: false, waitSec: Math.ceil((COOLDOWN_MS - elapsed) / 1000) };
    }
  } catch {
    // ignore
  }
  return { ok: true, waitSec: 0 };
}

export function recordLeadSubmit(): void {
  try {
    localStorage.setItem(LEAD_COOLDOWN_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

export const INITIAL_AUDIT_LOGS: AuditEntry[] = [
  {
    id: "aud-1",
    timestamp: "2026-12-20T09:10:00+06:00",
    actor: "Аскар Токтогулов",
    action: "Обновил статус на «В пути»",
    target: "#AA-1051 Mercedes-Benz E300 AMG Line",
  },
  {
    id: "aud-2",
    timestamp: "2026-12-19T18:22:00+06:00",
    actor: "Нурлан Сыдыков",
    action: "Взял заявку в работу",
    target: "#REQ-203 Kia K5 (Ош)",
  },
];
