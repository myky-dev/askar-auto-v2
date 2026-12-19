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
import { type Currency, type Lang } from "@/lib/currency";
import { DICTIONARY, type Dictionary } from "@/lib/i18n";

export type Theme = "light" | "dark";

export type ToastState = {
  id: number;
  message: string;
  tone?: "default" | "success" | "warning";
} | null;

type AppContextValue = {
  cars: Car[];
  favorites: string[];
  lang: Lang;
  currency: Currency;
  theme: Theme;
  t: Dictionary;
  searchQuery: string;
  favoritesOnly: boolean;
  isVerifyModalOpen: boolean;
  toast: ToastState;
  hydrated: boolean;
  setLang: (lang: Lang) => void;
  setCurrency: (currency: Currency) => void;
  toggleTheme: () => void;
  setSearchQuery: (q: string) => void;
  setFavoritesOnly: (val: boolean) => void;
  toggleFavoritesOnly: () => void;
  toggleFavorite: (carId: string) => void;
  openVerifyModal: (prefill?: string) => void;
  closeVerifyModal: () => void;
  verifyPrefill: string;
  showToast: (message: string, tone?: "default" | "success" | "warning") => void;
  updateCarStatus: (carId: string, status: CarStatus) => void;
  updateCarPrice: (carId: string, priceUsd: number) => void;
  addCar: (newCar: Omit<Car, "id" | "lot" | "createdOrder">) => Car;
  resetDemoData: () => void;
};

const CARS_STORAGE_KEY = "askar_avto_cars_v1";
const FAVS_STORAGE_KEY = "askar_avto_favs_v1";
const THEME_STORAGE_KEY = "askar_avto_theme";
const LANG_STORAGE_KEY = "askar_avto_lang";
const CURRENCY_STORAGE_KEY = "askar_avto_currency";

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cars, setCars] = useState<Car[]>(INITIAL_CARS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [lang, setLangState] = useState<Lang>("ru");
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [theme, setThemeState] = useState<Theme>("light");
  const [searchQuery, setSearchQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyPrefill, setVerifyPrefill] = useState("");
  const [toast, setToast] = useState<ToastState>(null);
  const [hydrated, setHydrated] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const savedCars = localStorage.getItem(CARS_STORAGE_KEY);
      if (savedCars) {
        const parsed = JSON.parse(savedCars) as Car[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCars(parsed);
        }
      }
      const savedFavs = localStorage.getItem(FAVS_STORAGE_KEY);
      if (savedFavs) {
        const parsedFavs = JSON.parse(savedFavs) as string[];
        if (Array.isArray(parsedFavs)) setFavorites(parsedFavs);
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
      // Ignore storage errors in private browsing
    } finally {
      setHydrated(true);
    }
  }, []);

  const persistCars = useCallback((next: Car[]) => {
    setCars(next);
    try {
      localStorage.setItem(CARS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const showToast = useCallback(
    (message: string, tone: "default" | "success" | "warning" = "default") => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2800);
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
        try {
          localStorage.setItem(FAVS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        showToast(exists ? dict.card.removedFav : dict.card.addedFav, exists ? "default" : "success");
        return next;
      });
    },
    [lang, showToast]
  );

  const toggleFavoritesOnly = useCallback(() => {
    setFavoritesOnly((prev) => !prev);
  }, []);

  const openVerifyModal = useCallback((prefill = "") => {
    setVerifyPrefill(prefill);
    setIsVerifyModalOpen(true);
  }, []);

  const closeVerifyModal = useCallback(() => {
    setIsVerifyModalOpen(false);
  }, []);

  const updateCarStatus = useCallback(
    (carId: string, status: CarStatus) => {
      const next: Car[] = cars.map((car) => {
        if (car.id !== carId) return car;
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
        return {
          ...car,
          status,
          location: nextLocation,
          transit: nextTransit,
        };
      });
      persistCars(next);
      showToast(DICTIONARY[lang].admin.statusUpdated, "success");
    },
    [cars, lang, persistCars, showToast]
  );

  const updateCarPrice = useCallback(
    (carId: string, priceUsd: number) => {
      if (!Number.isFinite(priceUsd) || priceUsd <= 0) return;
      const next = cars.map((car) =>
        car.id === carId ? { ...car, priceUsd: Math.round(priceUsd) } : car
      );
      persistCars(next);
      showToast(DICTIONARY[lang].admin.priceUpdated, "success");
    },
    [cars, lang, persistCars, showToast]
  );

  const addCar = useCallback(
    (payload: Omit<Car, "id" | "lot" | "createdOrder">): Car => {
      const maxNum = cars.reduce((acc, c) => {
        const match = c.lot.match(/(\d+)/);
        const num = match ? Number(match[1]) : 1040;
        return Math.max(acc, num);
      }, 1054);
      const maxOrder = cars.reduce((acc, c) => Math.max(acc, c.createdOrder), 0);
      const nextLotNum = maxNum + 1;
      const slugBase = `${payload.brand}-${payload.model}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const created: Car = {
        ...payload,
        id: `${slugBase || "lot"}-${nextLotNum}`,
        lot: `#AA-${nextLotNum}`,
        createdOrder: maxOrder + 1,
      };
      persistCars([created, ...cars]);
      showToast(DICTIONARY[lang].admin.carAdded, "success");
      return created;
    },
    [cars, lang, persistCars, showToast]
  );

  const resetDemoData = useCallback(() => {
    persistCars(INITIAL_CARS);
    setFavorites([]);
    try {
      localStorage.removeItem(FAVS_STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast(DICTIONARY[lang].admin.resetDone, "default");
  }, [lang, persistCars, showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      cars,
      favorites,
      lang,
      currency,
      theme,
      t: DICTIONARY[lang],
      searchQuery,
      favoritesOnly,
      isVerifyModalOpen,
      toast,
      hydrated,
      setLang,
      setCurrency,
      toggleTheme,
      setSearchQuery,
      setFavoritesOnly,
      toggleFavoritesOnly,
      toggleFavorite,
      openVerifyModal,
      closeVerifyModal,
      verifyPrefill,
      showToast,
      updateCarStatus,
      updateCarPrice,
      addCar,
      resetDemoData,
    }),
    [
      cars,
      favorites,
      lang,
      currency,
      theme,
      searchQuery,
      favoritesOnly,
      isVerifyModalOpen,
      toast,
      hydrated,
      setLang,
      setCurrency,
      toggleTheme,
      toggleFavoritesOnly,
      toggleFavorite,
      openVerifyModal,
      closeVerifyModal,
      verifyPrefill,
      showToast,
      updateCarStatus,
      updateCarPrice,
      addCar,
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
