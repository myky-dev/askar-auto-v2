"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import { INITIAL_CARS, type Car, type CarStatus } from "@/data/cars";
import { INITIAL_LEADS, type Lead, type LeadStatus } from "@/data/leads";
import {
  normalizePhoneDigits,
  normalizeWhatsapp,
  OFFICIAL_MANAGERS,
  type Manager,
} from "@/data/managers";
import { DEFAULT_USD_TO_KGS, type Currency, type Lang } from "@/lib/currency";
import { DICTIONARY, type Dictionary } from "@/lib/i18n";
import {
  clampInt,
  isSafeImageSrc,
  LIMITS,
  sanitizeBackupJson,
  sanitizePhone,
  sanitizeText,
  sanitizeVin,
} from "@/lib/sanitize";
import {
  INITIAL_AUDIT_LOGS,
  type AuditEntry,
} from "@/lib/security";

export type Theme = "light" | "dark";
export type RequestTab = "sell" | "buy";

export type ToastState = {
  id: number;
  message: string;
  tone?: "default" | "success" | "warning";
} | null;

const STATIC_CAR_IDS = new Set(INITIAL_CARS.map((c) => c.id));

export function getCarHref(carId: string): string {
  if (STATIC_CAR_IDS.has(carId)) {
    return `/car/${carId}`;
  }
  return `/lot?id=${encodeURIComponent(carId)}`;
}

type AppContextValue = {
  cars: Car[];
  leads: Lead[];
  managers: Manager[];
  exchangeRate: number;
  auditLogs: AuditEntry[];
  favorites: string[];
  compareIds: string[];
  recentlyViewed: string[];
  lang: Lang;
  currency: Currency;
  theme: Theme;
  t: Dictionary;
  searchQuery: string;
  favoritesOnly: boolean;
  isVerifyModalOpen: boolean;
  verifyPrefill: string;
  isRequestModalOpen: boolean;
  requestModalTab: RequestTab;
  requestModalContextCar: Car | null;
  isCompareOpen: boolean;
  storyCar: Car | null;
  toast: ToastState;
  hydrated: boolean;
  setLang: (lang: Lang) => void;
  setCurrency: (currency: Currency) => void;
  toggleTheme: () => void;
  setSearchQuery: (q: string) => void;
  setFavoritesOnly: (val: boolean) => void;
  toggleFavoritesOnly: () => void;
  toggleFavorite: (carId: string) => void;
  toggleCompare: (carId: string) => void;
  clearCompare: () => void;
  recordCarView: (carId: string) => void;
  clearRecentlyViewed: () => void;
  openCompare: () => void;
  closeCompare: () => void;
  openStoryModal: (car: Car) => void;
  closeStoryModal: () => void;
  openVerifyModal: (prefill?: string) => void;
  closeVerifyModal: () => void;
  openRequestModal: (tab?: RequestTab, contextCar?: Car | null) => void;
  closeRequestModal: () => void;
  showToast: (message: string, tone?: "default" | "success" | "warning") => void;
  logAction: (actor: string, action: string, target: string) => void;
  // Car CRUD
  updateCarStatus: (carId: string, status: CarStatus, actor?: string) => void;
  updateCarPrice: (carId: string, priceUsd: number, actor?: string) => void;
  advanceTransitStep: (carId: string, actor?: string) => void;
  addCar: (newCar: Omit<Car, "id" | "lot" | "createdOrder">, actor?: string) => Car;
  updateCar: (carId: string, patch: Partial<Car>, actor?: string) => void;
  deleteCar: (carId: string, actor?: string) => void;
  duplicateCar: (carId: string, actor?: string) => Car | null;
  // Leads CRM
  addLead: (payload: Omit<Lead, "id" | "code" | "status" | "createdAt">) => Lead;
  updateLeadStatus: (leadId: string, status: LeadStatus, actor?: string) => void;
  updateLeadNote: (leadId: string, note: string, actor?: string) => void;
  linkLeadToCar: (leadId: string, carId: string, actor?: string) => void;
  deleteLead: (leadId: string, actor?: string) => void;
  // Managers (Anti-Scam registry)
  addManager: (m: Omit<Manager, "id" | "digits" | "whatsapp">, actor?: string) => Manager;
  updateManager: (id: string, patch: Partial<Manager>, actor?: string) => void;
  deleteManager: (id: string, actor?: string) => void;
  // Settings & Backup
  setExchangeRate: (rate: number, actor?: string) => void;
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => boolean;
  resetDemoData: () => void;
};

const CARS_STORAGE_KEY = "askar_avto_cars_v1";
const LEADS_STORAGE_KEY = "askar_auto_leads_v1";
const MANAGERS_STORAGE_KEY = "askar_auto_managers_v1";
const RATE_STORAGE_KEY = "askar_auto_rate_v1";
const AUDIT_STORAGE_KEY = "askar_auto_audit_v1";
const FAVS_STORAGE_KEY = "askar_avto_favs_v1";
const RECENT_STORAGE_KEY = "askar_auto_recent_v1";
const THEME_STORAGE_KEY = "askar_avto_theme";
const LANG_STORAGE_KEY = "askar_avto_lang";
const CURRENCY_STORAGE_KEY = "askar_avto_currency";

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cars, setCars] = useState<Car[]>(INITIAL_CARS);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [managers, setManagers] = useState<Manager[]>(OFFICIAL_MANAGERS);
  const [exchangeRate, setExchangeRateState] = useState<number>(DEFAULT_USD_TO_KGS);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(INITIAL_AUDIT_LOGS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [storyCar, setStoryCar] = useState<Car | null>(null);
  const [lang, setLangState] = useState<Lang>("ru");
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [theme, setThemeState] = useState<Theme>("light");
  const [searchQuery, setSearchQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyPrefill, setVerifyPrefill] = useState("");
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestModalTab, setRequestModalTab] = useState<RequestTab>("sell");
  const [requestModalContextCar, setRequestModalContextCar] = useState<Car | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [hydrated, setHydrated] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const savedCars = localStorage.getItem(CARS_STORAGE_KEY);
      if (savedCars) {
        const parsed = JSON.parse(savedCars) as Car[];
        if (Array.isArray(parsed) && parsed.length > 0) setCars(parsed);
      }
      const savedLeads = localStorage.getItem(LEADS_STORAGE_KEY);
      if (savedLeads) {
        const parsed = JSON.parse(savedLeads) as Lead[];
        if (Array.isArray(parsed)) setLeads(parsed);
      }
      const savedManagers = localStorage.getItem(MANAGERS_STORAGE_KEY);
      if (savedManagers) {
        const parsed = JSON.parse(savedManagers) as Manager[];
        if (Array.isArray(parsed) && parsed.length > 0) setManagers(parsed);
      }
      const savedRate = Number(localStorage.getItem(RATE_STORAGE_KEY));
      if (Number.isFinite(savedRate) && savedRate >= 40 && savedRate <= 200) {
        setExchangeRateState(savedRate);
      }
      const savedAudit = localStorage.getItem(AUDIT_STORAGE_KEY);
      if (savedAudit) {
        const parsed = JSON.parse(savedAudit) as AuditEntry[];
        if (Array.isArray(parsed)) setAuditLogs(parsed);
      }
      const savedFavs = localStorage.getItem(FAVS_STORAGE_KEY);
      if (savedFavs) {
        const parsedFavs = JSON.parse(savedFavs) as string[];
        if (Array.isArray(parsedFavs)) setFavorites(parsedFavs);
      }
      const savedRecent = localStorage.getItem(RECENT_STORAGE_KEY);
      if (savedRecent) {
        const parsedRecent = JSON.parse(savedRecent) as string[];
        if (Array.isArray(parsedRecent)) setRecentlyViewed(parsedRecent.slice(0, 4));
      }
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setThemeState(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "ru" || savedLang === "kg") {
        setLangState(savedLang);
        document.documentElement.lang = savedLang;
      }
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (savedCurrency === "USD" || savedCurrency === "KGS") {
        setCurrencyState(savedCurrency);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }, []);

  const logAction = useCallback(
    (actor: string, action: string, target: string) => {
      setAuditLogs((prev) => {
        const entry: AuditEntry = {
          id: `aud-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          timestamp: new Date().toISOString(),
          actor,
          action,
          target,
        };
        const next = [entry, ...prev].slice(0, 40);
        persist(AUDIT_STORAGE_KEY, next);
        return next;
      });
    },
    [persist]
  );

  const showToast = useCallback(
    (message: string, tone: "default" | "success" | "warning" = "default") => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
    },
    []
  );

  const setLang = useCallback((nextLang: Lang) => {
    setLangState(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      document.documentElement.lang = nextLang;
    } catch {
      // ignore
    }
  }, []);

  const setCurrency = useCallback((nextCurrency: Currency) => {
    setCurrencyState(nextCurrency);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, nextCurrency);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(
    (carId: string) => {
      const dict = DICTIONARY[lang];
      setFavorites((prev) => {
        const exists = prev.includes(carId);
        const next = exists ? prev.filter((id) => id !== carId) : [...prev, carId];
        persist(FAVS_STORAGE_KEY, next);
        showToast(
          exists ? dict.card.removedFav : dict.card.addedFav,
          exists ? "default" : "success"
        );
        return next;
      });
    },
    [lang, persist, showToast]
  );

  const toggleCompare = useCallback(
    (carId: string) => {
      const dict = DICTIONARY[lang];
      setCompareIds((prev) => {
        if (prev.includes(carId)) {
          showToast(dict.compare.removed, "default");
          return prev.filter((id) => id !== carId);
        }
        if (prev.length >= 3) {
          showToast(dict.compare.limit, "warning");
          return prev;
        }
        showToast(dict.compare.added, "success");
        return [...prev, carId];
      });
    },
    [lang, showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    setIsCompareOpen(false);
  }, []);

  const openCompare = useCallback(() => setIsCompareOpen(true), []);
  const closeCompare = useCallback(() => setIsCompareOpen(false), []);

  const toggleFavoritesOnly = useCallback(() => {
    setFavoritesOnly((prev) => !prev);
  }, []);

  const openVerifyModal = useCallback((prefill = "") => {
    setVerifyPrefill(prefill);
    setIsVerifyModalOpen(true);
  }, []);

  const closeVerifyModal = useCallback(() => setIsVerifyModalOpen(false), []);

  const openRequestModal = useCallback(
    (tab: RequestTab = "sell", contextCar: Car | null = null) => {
      setRequestModalTab(tab);
      setRequestModalContextCar(contextCar);
      setIsRequestModalOpen(true);
    },
    []
  );

  const closeRequestModal = useCallback(() => {
    setIsRequestModalOpen(false);
    setRequestModalContextCar(null);
  }, []);

  // --- Car CRUD ---
  const updateCarStatus = useCallback(
    (carId: string, status: CarStatus, actor = "Менеджер") => {
      let targetLabel = carId;
      setCars((prev) => {
        const next: Car[] = prev.map((car) => {
          if (car.id !== carId) return car;
          targetLabel = `${car.lot} ${car.brand} ${car.model}`;
          const nextLocation: Car["location"] =
            status === "in_transit"
              ? "in_transit"
              : car.location === "in_transit"
              ? car.transit?.destination ?? "bishkek"
              : car.location;
          const nextTransit =
            status === "in_transit"
              ? car.transit ?? {
                  step: 2 as const,
                  progress: 70,
                  etaDays: 10,
                  etaDateRu: "30 дек",
                  etaDateKg: "30-дек",
                  destination: "bishkek" as const,
                  currentPointRu: "В пути к границе КР",
                  currentPointKg: "КР чек арасына жолдо",
                }
              : car.transit;
          return { ...car, status, location: nextLocation, transit: nextTransit };
        });
        persist(CARS_STORAGE_KEY, next);
        return next;
      });
      logAction(actor, `Статус → «${DICTIONARY.ru.statuses[status]}»`, targetLabel);
      showToast(DICTIONARY[lang].admin.statusUpdated, "success");
    },
    [lang, logAction, persist, showToast]
  );

  const updateCarPrice = useCallback(
    (carId: string, priceUsd: number, actor = "Менеджер") => {
      if (!Number.isFinite(priceUsd) || priceUsd <= 0) return;
      const rounded = clampInt(priceUsd, LIMITS.CAR_PRICE.min, LIMITS.CAR_PRICE.max, 20000);
      let targetLabel = carId;
      setCars((prev) => {
        const next = prev.map((car) => {
          if (car.id !== carId) return car;
          targetLabel = `${car.lot} ${car.brand} ${car.model}`;
          return { ...car, priceUsd: rounded };
        });
        persist(CARS_STORAGE_KEY, next);
        return next;
      });
      logAction(actor, `Цена → $${rounded.toLocaleString("en-US")}`, targetLabel);
      showToast(DICTIONARY[lang].admin.priceUpdated, "success");
    },
    [lang, logAction, persist, showToast]
  );

  const addCar = useCallback(
    (
      payload: Omit<Car, "id" | "lot" | "createdOrder">,
      actor = "Менеджер"
    ): Car => {
      const maxNum = cars.reduce((acc, c) => {
        const match = c.lot.match(/(\d+)/);
        return Math.max(acc, match ? Number(match[1]) : 1040);
      }, 1054);
      const maxOrder = cars.reduce((acc, c) => Math.max(acc, c.createdOrder), 0);
      const nextLotNum = maxNum + 1;
      const safeBrand = sanitizeText(payload.brand, 40) || "Toyota";
      const safeModel = sanitizeText(payload.model, 60) || "Model";
      const safeImages = payload.images.filter(isSafeImageSrc).slice(0, 8);
      const slugBase = `${safeBrand}-${safeModel}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const created: Car = {
        ...payload,
        brand: safeBrand,
        model: safeModel,
        year: clampInt(payload.year, LIMITS.FILTER_YEAR.hardMin, LIMITS.FILTER_YEAR.hardMax, 2024),
        priceUsd: clampInt(payload.priceUsd, LIMITS.CAR_PRICE.min, LIMITS.CAR_PRICE.max, 20000),
        mileageKm: clampInt(payload.mileageKm, 0, LIMITS.FILTER_MILEAGE.hardMax, 0),
        vin: sanitizeVin(payload.vin) || "JT1AA24KG8000000",
        expertNoteRu: sanitizeText(payload.expertNoteRu, LIMITS.MAX_LONG_TEXT),
        expertNoteKg: sanitizeText(payload.expertNoteKg, LIMITS.MAX_LONG_TEXT),
        images: safeImages.length > 0 ? safeImages : ["/images/cars/camry-75/front.webp"],
        id: `${slugBase || "lot"}-${nextLotNum}`,
        lot: `#AA-${nextLotNum}`,
        createdOrder: maxOrder + 1,
      };
      const next = [created, ...cars];
      setCars(next);
      persist(CARS_STORAGE_KEY, next);
      logAction(actor, "Добавлен новый лот", `${created.lot} ${created.brand} ${created.model}`);
      showToast(DICTIONARY[lang].admin.carAdded, "success");
      return created;
    },
    [cars, lang, logAction, persist, showToast]
  );

  const updateCar = useCallback(
    (carId: string, patch: Partial<Car>, actor = "Менеджер") => {
      let targetLabel = carId;
      setCars((prev) => {
        const next = prev.map((car) => {
          if (car.id !== carId) return car;
          const updated = { ...car, ...patch };
          targetLabel = `${updated.lot} ${updated.brand} ${updated.model}`;
          return updated;
        });
        persist(CARS_STORAGE_KEY, next);
        return next;
      });
      logAction(actor, "Обновлён лот", targetLabel);
      showToast(DICTIONARY[lang].admin.carUpdated, "success");
    },
    [lang, logAction, persist, showToast]
  );

  const deleteCar = useCallback(
    (carId: string, actor = "Менеджер") => {
      const existing = cars.find((c) => c.id === carId);
      const next = cars.filter((c) => c.id !== carId);
      setCars(next);
      persist(CARS_STORAGE_KEY, next);
      setFavorites((prev) => {
        const nf = prev.filter((id) => id !== carId);
        persist(FAVS_STORAGE_KEY, nf);
        return nf;
      });
      setCompareIds((prev) => prev.filter((id) => id !== carId));
      if (existing) {
        logAction(actor, "Удалён лот", `${existing.lot} ${existing.brand} ${existing.model}`);
      }
      showToast(DICTIONARY[lang].admin.carDeleted, "default");
    },
    [cars, lang, logAction, persist, showToast]
  );

  const duplicateCar = useCallback(
    (carId: string, actor = "Менеджер"): Car | null => {
      const src = cars.find((c) => c.id === carId);
      if (!src) return null;
      const { id: _id, lot: _lot, createdOrder: _order, ...rest } = src;
      const copy = addCar({ ...rest, status: "available" }, actor);
      showToast(DICTIONARY[lang].admin.carDuplicated, "success");
      return copy;
    },
    [addCar, cars, lang, showToast]
  );

  // --- Leads CRM ---
  const addLead = useCallback(
    (payload: Omit<Lead, "id" | "code" | "status" | "createdAt">): Lead => {
      const maxNum = leads.reduce((acc, l) => {
        const m = l.code.match(/(\d+)/);
        return Math.max(acc, m ? Number(m[1]) : 200);
      }, 203);
      const nextNum = maxNum + 1;
      const created: Lead = {
        ...payload,
        name: sanitizeText(payload.name, 64),
        phone: sanitizePhone(payload.phone),
        brand: payload.brand ? sanitizeText(payload.brand, 40) : undefined,
        model: payload.model ? sanitizeText(payload.model, 60) : undefined,
        desiredCar: payload.desiredCar ? sanitizeText(payload.desiredCar, 100) : undefined,
        budgetRange: payload.budgetRange ? sanitizeText(payload.budgetRange, 64) : undefined,
        year:
          payload.year !== undefined
            ? clampInt(payload.year, LIMITS.FILTER_YEAR.hardMin, LIMITS.FILTER_YEAR.hardMax, 2022)
            : undefined,
        priceUsd:
          payload.priceUsd !== undefined
            ? clampInt(payload.priceUsd, LIMITS.CAR_PRICE.min, LIMITS.CAR_PRICE.max, 20000)
            : undefined,
        mileageKm:
          payload.mileageKm !== undefined
            ? clampInt(payload.mileageKm, 0, LIMITS.FILTER_MILEAGE.hardMax, 0)
            : undefined,
        photos: payload.photos?.filter(isSafeImageSrc).slice(0, 3),
        comment: payload.comment ? sanitizeText(payload.comment, LIMITS.MAX_LONG_TEXT) : undefined,
        id: `lead-${nextNum}-${Date.now()}`,
        code: `#REQ-${nextNum}`,
        status: "new",
        createdAt: new Date().toISOString(),
      };
      const next = [created, ...leads];
      setLeads(next);
      persist(LEADS_STORAGE_KEY, next);
      logAction(
        "Сайт",
        created.type === "sell" ? "Новая заявка на продажу" : "Новая заявка на подбор",
        `${created.code} ${created.brand || created.desiredCar || created.name}`
      );
      return created;
    },
    [leads, logAction, persist]
  );

  const updateLeadStatus = useCallback(
    (leadId: string, status: LeadStatus, actor = "Менеджер") => {
      let targetLabel = leadId;
      setLeads((prev) => {
        const next = prev.map((l) => {
          if (l.id !== leadId) return l;
          targetLabel = l.code;
          return { ...l, status };
        });
        persist(LEADS_STORAGE_KEY, next);
        return next;
      });
      logAction(actor, `Заявка → «${DICTIONARY.ru.admin.leadStatuses[status]}»`, targetLabel);
      showToast(DICTIONARY[lang].admin.statusUpdated, "success");
    },
    [lang, logAction, persist, showToast]
  );

  const linkLeadToCar = useCallback(
    (leadId: string, carId: string, actor = "Менеджер") => {
      const targetLabel = leads.find((l) => l.id === leadId)?.code ?? leadId;
      setLeads((prev) => {
        const next = prev.map((l) =>
          l.id === leadId
            ? { ...l, status: "published" as const, publishedCarId: carId }
            : l
        );
        persist(LEADS_STORAGE_KEY, next);
        return next;
      });
      logAction(actor, "Опубликовал заявку в каталог", targetLabel);
    },
    [leads, logAction, persist]
  );

  const updateLeadNote = useCallback(
    (leadId: string, note: string, actor = "Менеджер") => {
      const targetLabel = leads.find((l) => l.id === leadId)?.code ?? leadId;
      setLeads((prev) => {
        const next = prev.map((l) =>
          l.id === leadId ? { ...l, managerNote: note.trim() } : l
        );
        persist(LEADS_STORAGE_KEY, next);
        return next;
      });
      logAction(actor, "Обновил заметку к заявке", targetLabel);
      showToast(DICTIONARY[lang].admin.carUpdated, "success");
    },
    [lang, leads, logAction, persist, showToast]
  );

  const recordCarView = useCallback(
    (carId: string) => {
      setRecentlyViewed((prev) => {
        let base = prev;
        if (prev.length === 0) {
          try {
            const raw = localStorage.getItem(RECENT_STORAGE_KEY);
            if (raw) {
              const parsed = JSON.parse(raw) as string[];
              if (Array.isArray(parsed)) base = parsed;
            }
          } catch {
            // ignore
          }
        }
        const next = [carId, ...base.filter((id) => id !== carId)].slice(0, 4);
        persist(RECENT_STORAGE_KEY, next);
        return next;
      });
    },
    [persist]
  );

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    try {
      localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const openStoryModal = useCallback((car: Car) => setStoryCar(car), []);
  const closeStoryModal = useCallback(() => setStoryCar(null), []);

  const advanceTransitStep = useCallback(
    (carId: string, actor = "Менеджер") => {
      const target = cars.find((c) => c.id === carId);
      if (!target || target.status !== "in_transit" || !target.transit) return;

      const curStep = target.transit.step;
      const dest = target.transit.destination;
      const destRu = dest === "osh" ? "Ош" : "Бишкек";
      const destKg = dest === "osh" ? "Ош" : "Бишкек";

      if (curStep >= 2) {
        // Arrived in Kyrgyzstan -> transition directly to available
        const nextCars = cars.map((c) =>
          c.id === carId
            ? {
                ...c,
                status: "available" as const,
                location: dest,
                transit: undefined,
              }
            : c
        );
        setCars(nextCars);
        persist(CARS_STORAGE_KEY, nextCars);
        logAction(actor, `Прибыло (${destRu}) → «В наличии»`, `${target.lot} ${target.brand} ${target.model}`);
        showToast(DICTIONARY[lang].admin.transitArrivedToast, "success");
        return;
      }

      const nextStep = (curStep + 1) as 0 | 1 | 2 | 3;
      const progressMap: Record<number, number> = { 0: 25, 1: 50, 2: 75, 3: 100 };
      const pointRuMap: Record<number, string> = {
        1: "Погрузка в порту отправки",
        2: `В пути к границе КР (${destRu})`,
        3: `Прибыло: ${destRu}`,
      };
      const pointKgMap: Record<number, string> = {
        1: "Портто жүктөлүүдө",
        2: `КР чек арасына жолдо (${destKg})`,
        3: `Келди: ${destKg}`,
      };
      const nextDays = Math.max(2, target.transit.etaDays - 5);

      const nextCars = cars.map((c) =>
        c.id === carId && c.transit
          ? {
              ...c,
              transit: {
                ...c.transit,
                step: nextStep,
                progress: progressMap[nextStep] ?? 75,
                etaDays: nextDays,
                currentPointRu: pointRuMap[nextStep] ?? c.transit.currentPointRu,
                currentPointKg: pointKgMap[nextStep] ?? c.transit.currentPointKg,
              },
            }
          : c
      );
      setCars(nextCars);
      persist(CARS_STORAGE_KEY, nextCars);
      logAction(actor, `Доставка: этап ${nextStep + 1}/4`, `${target.lot} ${target.brand} ${target.model}`);
      showToast(DICTIONARY[lang].admin.statusUpdated, "success");
    },
    [cars, lang, logAction, persist, showToast]
  );

  const deleteLead = useCallback(
    (leadId: string, actor = "Менеджер") => {
      const existing = leads.find((l) => l.id === leadId);
      const next = leads.filter((l) => l.id !== leadId);
      setLeads(next);
      persist(LEADS_STORAGE_KEY, next);
      if (existing) logAction(actor, "Удалил заявку", existing.code);
    },
    [leads, logAction, persist]
  );

  // --- Managers CRUD ---
  const addManager = useCallback(
    (
      m: Omit<Manager, "id" | "digits" | "whatsapp">,
      actor = "Владелец"
    ): Manager => {
      const digits = normalizePhoneDigits(m.phone);
      const created: Manager = {
        ...m,
        id: `mgr-${Date.now()}`,
        digits,
        whatsapp: normalizeWhatsapp(m.phone),
      };
      const next = [...managers, created];
      setManagers(next);
      persist(MANAGERS_STORAGE_KEY, next);
      logAction(actor, "Добавил менеджера", `${created.name} (${created.phone})`);
      showToast(DICTIONARY[lang].admin.managerSaved, "success");
      return created;
    },
    [lang, logAction, managers, persist, showToast]
  );

  const updateManager = useCallback(
    (id: string, patch: Partial<Manager>, actor = "Владелец") => {
      let label = id;
      setManagers((prev) => {
        const next = prev.map((m) => {
          if (m.id !== id) return m;
          const phone = patch.phone ?? m.phone;
          const updated: Manager = {
            ...m,
            ...patch,
            phone,
            digits: normalizePhoneDigits(phone),
            whatsapp: normalizeWhatsapp(phone),
          };
          label = updated.name;
          return updated;
        });
        persist(MANAGERS_STORAGE_KEY, next);
        return next;
      });
      logAction(actor, "Обновил контакты менеджера", label);
      showToast(DICTIONARY[lang].admin.managerSaved, "success");
    },
    [lang, logAction, persist, showToast]
  );

  const deleteManager = useCallback(
    (id: string, actor = "Владелец") => {
      if (managers.length <= 1) return;
      const existing = managers.find((m) => m.id === id);
      const next = managers.filter((m) => m.id !== id);
      setManagers(next);
      persist(MANAGERS_STORAGE_KEY, next);
      if (existing) logAction(actor, "Удалил менеджера", existing.name);
      showToast(DICTIONARY[lang].admin.managerDeleted, "default");
    },
    [lang, logAction, managers, persist, showToast]
  );

  // --- Exchange Rate & Backup ---
  const setExchangeRate = useCallback(
    (rate: number, actor = "Владелец") => {
      if (!Number.isFinite(rate) || rate < LIMITS.EXCHANGE_RATE.min || rate > LIMITS.EXCHANGE_RATE.max) return;
      const rounded = Math.round(rate * 100) / 100;
      setExchangeRateState(rounded);
      try {
        localStorage.setItem(RATE_STORAGE_KEY, String(rounded));
      } catch {
        // ignore
      }
      logAction(actor, "Обновил курс USD → KGS", String(rounded));
      showToast(DICTIONARY[lang].admin.rateSaved, "success");
    },
    [lang, logAction, showToast]
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        exchangeRate,
        managers,
        cars,
        leads,
      },
      null,
      2
    );
  }, [cars, exchangeRate, leads, managers]);

  const importBackupJson = useCallback(
    (raw: string): boolean => {
      const data = sanitizeBackupJson(raw);
      if (!data) {
        showToast(DICTIONARY[lang].admin.importFail, "warning");
        return false;
      }
      if (data.cars && data.cars.length > 0) {
        setCars(data.cars);
        persist(CARS_STORAGE_KEY, data.cars);
      }
      if (data.leads) {
        setLeads(data.leads);
        persist(LEADS_STORAGE_KEY, data.leads);
      }
      if (data.managers && data.managers.length > 0) {
        setManagers(data.managers);
        persist(MANAGERS_STORAGE_KEY, data.managers);
      }
      if (typeof data.exchangeRate === "number") {
        setExchangeRateState(data.exchangeRate);
        try {
          localStorage.setItem(RATE_STORAGE_KEY, String(data.exchangeRate));
        } catch {
          // ignore
        }
      }
      logAction("Владелец", "Импорт резервной копии", "JSON");
      showToast(DICTIONARY[lang].admin.importOk, "success");
      return true;
    },
    [lang, logAction, persist, showToast]
  );

  const resetDemoData = useCallback(() => {
    setCars(INITIAL_CARS);
    setLeads(INITIAL_LEADS);
    setManagers(OFFICIAL_MANAGERS);
    setExchangeRateState(DEFAULT_USD_TO_KGS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setFavorites([]);
    setCompareIds([]);
    setRecentlyViewed([]);
    try {
      localStorage.removeItem(CARS_STORAGE_KEY);
      localStorage.removeItem(LEADS_STORAGE_KEY);
      localStorage.removeItem(MANAGERS_STORAGE_KEY);
      localStorage.removeItem(RATE_STORAGE_KEY);
      localStorage.removeItem(AUDIT_STORAGE_KEY);
      localStorage.removeItem(FAVS_STORAGE_KEY);
      localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast(DICTIONARY[lang].admin.resetDone, "default");
  }, [lang, showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      cars,
      leads,
      managers,
      exchangeRate,
      auditLogs,
      favorites,
      compareIds,
      recentlyViewed,
      lang,
      currency,
      theme,
      t: DICTIONARY[lang],
      searchQuery,
      favoritesOnly,
      isVerifyModalOpen,
      verifyPrefill,
      isRequestModalOpen,
      requestModalTab,
      requestModalContextCar,
      isCompareOpen,
      storyCar,
      toast,
      hydrated,
      setLang,
      setCurrency,
      toggleTheme,
      setSearchQuery,
      setFavoritesOnly,
      toggleFavoritesOnly,
      toggleFavorite,
      toggleCompare,
      clearCompare,
      recordCarView,
      clearRecentlyViewed,
      openCompare,
      closeCompare,
      openStoryModal,
      closeStoryModal,
      openVerifyModal,
      closeVerifyModal,
      openRequestModal,
      closeRequestModal,
      showToast,
      logAction,
      updateCarStatus,
      updateCarPrice,
      advanceTransitStep,
      addCar,
      updateCar,
      deleteCar,
      duplicateCar,
      addLead,
      updateLeadStatus,
      updateLeadNote,
      linkLeadToCar,
      deleteLead,
      addManager,
      updateManager,
      deleteManager,
      setExchangeRate,
      exportBackupJson,
      importBackupJson,
      resetDemoData,
    }),
    [
      cars,
      leads,
      managers,
      exchangeRate,
      auditLogs,
      favorites,
      compareIds,
      recentlyViewed,
      lang,
      currency,
      theme,
      searchQuery,
      favoritesOnly,
      isVerifyModalOpen,
      verifyPrefill,
      isRequestModalOpen,
      requestModalTab,
      requestModalContextCar,
      isCompareOpen,
      storyCar,
      toast,
      hydrated,
      setLang,
      setCurrency,
      toggleTheme,
      toggleFavoritesOnly,
      toggleFavorite,
      toggleCompare,
      clearCompare,
      recordCarView,
      clearRecentlyViewed,
      openCompare,
      closeCompare,
      openStoryModal,
      closeStoryModal,
      openVerifyModal,
      closeVerifyModal,
      openRequestModal,
      closeRequestModal,
      showToast,
      logAction,
      updateCarStatus,
      updateCarPrice,
      advanceTransitStep,
      addCar,
      updateCar,
      deleteCar,
      duplicateCar,
      addLead,
      updateLeadStatus,
      updateLeadNote,
      linkLeadToCar,
      deleteLead,
      addManager,
      updateManager,
      deleteManager,
      setExchangeRate,
      exportBackupJson,
      importBackupJson,
      resetDemoData,
    ]
  );

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
