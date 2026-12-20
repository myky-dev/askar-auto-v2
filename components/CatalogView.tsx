"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Link2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  type CarLocation,
  type CarStatus,
  type OriginCountry,
} from "@/data/cars";
import { assetUrl } from "@/lib/assets";
import { formatNumberSpaces, formatUsd, getPricePair } from "@/lib/currency";
import { APPLE_SPRING, PILL_SPRING, TAP_SCALE } from "@/lib/motion";
import { LIMITS, parseSafeInt, sanitizeText } from "@/lib/sanitize";
import { getCarHref, useApp } from "./AppProvider";
import { CarCard } from "./CarCard";
import { RangeSliderControl } from "./RangeSliderControl";
import {
  FilterBottomSheet,
  type CustomsFilter,
  type SortOption,
} from "./FilterBottomSheet";
import { MobileCatalogDock } from "./MobileCatalogDock";

const VALID_STATUSES: Array<CarStatus | "all"> = [
  "all",
  "available",
  "in_transit",
  "reserved",
  "sold",
];
const VALID_ORIGINS: Array<OriginCountry | "all"> = [
  "all",
  "dubai",
  "korea",
  "usa",
  "china",
];
const VALID_LOCATIONS: Array<CarLocation | "all"> = [
  "all",
  "bishkek",
  "osh",
  "in_transit",
];
const VALID_CUSTOMS: CustomsFilter[] = ["all", "cleared", "pending"];
const VALID_SORTS: SortOption[] = [
  "newest",
  "price_asc",
  "price_desc",
  "year_desc",
];

type SelectOptionItem = {
  value: string;
  label: string;
};

function DropdownPill({
  value,
  onChange,
  ariaLabel,
  options,
  align = "left",
  isActiveValue,
}: {
  value: string;
  onChange: (val: string) => void;
  ariaLabel: string;
  options: SelectOptionItem[];
  align?: "left" | "right";
  isActiveValue?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const currentLabel =
    options.find((o) => o.value === value)?.label ?? options[0]?.label ?? "";

  return (
    <div ref={wrapRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`h-8.5 pl-3 pr-2.5 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
          isActiveValue
            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] border-transparent"
            : "bg-[var(--bg-card)] border-[var(--border-card)] hover:border-[var(--border-card-hover)] text-[var(--text-primary)]"
        }`}
      >
        <span>{currentLabel}</span>
        <ChevronDown
          strokeWidth={1.7}
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          } ${
            isActiveValue
              ? "text-[var(--accent-primary-fg)]/80"
              : "text-[var(--text-secondary)]"
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={APPLE_SPRING}
            className={`absolute top-[calc(100%+6px)] z-30 min-w-[164px] p-1.5 rounded-[18px] liquid-glass-popover ${
              align === "right" ? "right-0" : "left-0"
            }`}
          >
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  role="option"
                  aria-selected={selected}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-[12px] text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                      : "text-[var(--text-primary)] hover:bg-[var(--bg-control-hover)]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CatalogView() {
  const {
    cars,
    lang,
    currency,
    exchangeRate,
    recentlyViewed,
    clearRecentlyViewed,
    t,
    favorites,
    favoritesOnly,
    setFavoritesOnly,
    searchQuery,
    setSearchQuery,
    openRequestModal,
    showToast,
  } = useApp();

  const recentlyViewedCars = useMemo(
    () =>
      recentlyViewed
        .map((id) => cars.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [recentlyViewed, cars]
  );
  const searchParams = useSearchParams();

  const [status, setStatus] = useState<CarStatus | "all">("all");
  const [origin, setOrigin] = useState<OriginCountry | "all">("all");
  const [location, setLocation] = useState<CarLocation | "all">("all");
  const [brand, setBrand] = useState<string>("all");
  const [priceMin, setPriceMin] = useState<number | null>(null);
  const [priceMax, setPriceMax] = useState<number | null>(null);
  const [yearMin, setYearMin] = useState<number | null>(null);
  const [yearMax, setYearMax] = useState<number | null>(null);
  const [mileageMax, setMileageMax] = useState<number | null>(null);
  const [customs, setCustoms] = useState<CustomsFilter>("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(false);
  const desktopFiltersRef = useRef<HTMLDivElement>(null);
  const didMountSync = useRef(false);
  const skipNextUrlSync = useRef(false);

  // React to URL query changes — strictly sanitized against negative/XSS/malformed params
  const searchKey = searchParams.toString();
  useEffect(() => {
    skipNextUrlSync.current = true;
    const pStatus = searchParams.get("status") as CarStatus | "all" | null;
    setStatus(pStatus && VALID_STATUSES.includes(pStatus) ? pStatus : "all");

    const pOrigin = searchParams.get("origin") as OriginCountry | "all" | null;
    setOrigin(pOrigin && VALID_ORIGINS.includes(pOrigin) ? pOrigin : "all");

    const pLocation = searchParams.get("location") as CarLocation | "all" | null;
    setLocation(pLocation && VALID_LOCATIONS.includes(pLocation) ? pLocation : "all");

    const rawBrand = sanitizeText(searchParams.get("brand"), 40);
    setBrand(rawBrand || "all");

    const pPriceMin = searchParams.get("priceMin");
    const pPriceMax = searchParams.get("priceMax") ?? searchParams.get("budget");
    setPriceMin(
      pPriceMin !== null && pPriceMin !== "all"
        ? parseSafeInt(pPriceMin, 0, LIMITS.FILTER_PRICE.hardMax, LIMITS.FILTER_PRICE.min)
        : null
    );
    setPriceMax(
      pPriceMax !== null && pPriceMax !== "all"
        ? parseSafeInt(pPriceMax, 0, LIMITS.FILTER_PRICE.hardMax, LIMITS.FILTER_PRICE.max)
        : null
    );

    const pYearMin = searchParams.get("yearMin") ?? searchParams.get("year");
    const pYearMax = searchParams.get("yearMax");
    setYearMin(
      pYearMin !== null && pYearMin !== "all"
        ? parseSafeInt(pYearMin, LIMITS.FILTER_YEAR.hardMin, LIMITS.FILTER_YEAR.hardMax, LIMITS.FILTER_YEAR.min)
        : null
    );
    setYearMax(
      pYearMax !== null && pYearMax !== "all"
        ? parseSafeInt(pYearMax, LIMITS.FILTER_YEAR.hardMin, LIMITS.FILTER_YEAR.hardMax, LIMITS.FILTER_YEAR.max)
        : null
    );

    const pMileageMax = searchParams.get("mileageMax");
    setMileageMax(
      pMileageMax !== null && pMileageMax !== "all"
        ? parseSafeInt(pMileageMax, 0, LIMITS.FILTER_MILEAGE.hardMax, LIMITS.FILTER_MILEAGE.max)
        : null
    );

    const pCustoms = searchParams.get("customs") as CustomsFilter | null;
    setCustoms(pCustoms && VALID_CUSTOMS.includes(pCustoms) ? pCustoms : "all");

    const pSort = searchParams.get("sort") as SortOption | null;
    setSort(pSort && VALID_SORTS.includes(pSort) ? pSort : "newest");

    const pQ = searchParams.get("q");
    if (pQ !== null) setSearchQuery(sanitizeText(pQ, LIMITS.MAX_SEARCH_LEN));
    else if (didMountSync.current) setSearchQuery("");

    didMountSync.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchKey]);

  // Sync filters back to URL cleanly without page reload
  useEffect(() => {
    if (!didMountSync.current) return;
    if (skipNextUrlSync.current) {
      skipNextUrlSync.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (origin !== "all") params.set("origin", origin);
    if (location !== "all") params.set("location", location);
    if (brand !== "all") params.set("brand", brand);
    if (priceMin !== null) params.set("priceMin", String(priceMin));
    if (priceMax !== null) params.set("priceMax", String(priceMax));
    if (yearMin !== null) params.set("yearMin", String(yearMin));
    if (yearMax !== null) params.set("yearMax", String(yearMax));
    if (mileageMax !== null) params.set("mileageMax", String(mileageMax));
    if (customs !== "all") params.set("customs", customs);
    if (sort !== "newest") params.set("sort", sort);
    const safeQ = sanitizeText(searchQuery, LIMITS.MAX_SEARCH_LEN);
    if (safeQ) params.set("q", safeQ);

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [status, origin, location, brand, priceMin, priceMax, yearMin, yearMax, mileageMax, customs, sort, searchQuery]);

  // Close desktop consolidated Filters popover on outside click / Escape
  useEffect(() => {
    if (!desktopFiltersOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (
        desktopFiltersRef.current &&
        !desktopFiltersRef.current.contains(e.target as Node)
      ) {
        setDesktopFiltersOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDesktopFiltersOpen(false);
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, [desktopFiltersOpen]);

  const brands = useMemo(() => {
    return Array.from(new Set(cars.map((c) => c.brand))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [cars]);

  const statusCounts = useMemo(() => {
    return {
      all: cars.length,
      available: cars.filter((c) => c.status === "available").length,
      in_transit: cars.filter((c) => c.status === "in_transit").length,
      reserved: cars.filter((c) => c.status === "reserved").length,
      sold: cars.filter((c) => c.status === "sold").length,
    };
  }, [cars]);

  const filteredCars = useMemo(() => {
    const q = sanitizeText(searchQuery, LIMITS.MAX_SEARCH_LEN).toLowerCase();
    const list = cars.filter((car) => {
      if (favoritesOnly && !favorites.includes(car.id)) return false;
      if (status !== "all" && car.status !== status) return false;
      if (origin !== "all" && car.origin !== origin) return false;
      if (location !== "all" && car.location !== location) return false;
      if (brand !== "all" && car.brand !== brand) return false;
      if (priceMin !== null && car.priceUsd < priceMin) return false;
      if (priceMax !== null && car.priceUsd > priceMax) return false;
      if (yearMin !== null && car.year < yearMin) return false;
      if (yearMax !== null && car.year > yearMax) return false;
      if (mileageMax !== null && car.mileageKm > mileageMax) return false;
      if (customs === "cleared" && !car.customsCleared) return false;
      if (customs === "pending" && car.customsCleared) return false;
      if (q) {
        const hay = `${car.brand} ${car.model} ${car.lot} ${car.year} ${car.vin} ${t.origins[car.origin]} ${t.locations[car.location]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === "price_asc") {
      sorted.sort((a, b) => a.priceUsd - b.priceUsd);
    } else if (sort === "price_desc") {
      sorted.sort((a, b) => b.priceUsd - a.priceUsd);
    } else if (sort === "year_desc") {
      sorted.sort((a, b) => b.year - a.year || b.createdOrder - a.createdOrder);
    } else {
      sorted.sort((a, b) => b.createdOrder - a.createdOrder);
    }
    return sorted;
  }, [
    cars,
    favorites,
    favoritesOnly,
    status,
    origin,
    location,
    brand,
    priceMin,
    priceMax,
    yearMin,
    yearMax,
    mileageMax,
    customs,
    sort,
    searchQuery,
    t,
  ]);

  const isPriceActive = priceMin !== null || priceMax !== null;
  const isYearActive = yearMin !== null || yearMax !== null;
  const isMileageActive = mileageMax !== null;

  const popoverFilterCount =
    (location !== "all" ? 1 : 0) +
    (isPriceActive ? 1 : 0) +
    (isYearActive ? 1 : 0) +
    (isMileageActive ? 1 : 0) +
    (customs !== "all" ? 1 : 0);

  const mobileFilterCount =
    popoverFilterCount +
    (origin !== "all" ? 1 : 0) +
    (brand !== "all" ? 1 : 0) +
    (sort !== "newest" ? 1 : 0);

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; clear: () => void }> = [];
    if (favoritesOnly) {
      chips.push({
        key: "fav",
        label: t.filters.favoritesOnly,
        clear: () => setFavoritesOnly(false),
      });
    }
    if (searchQuery.trim()) {
      chips.push({
        key: "q",
        label: `“${sanitizeText(searchQuery, LIMITS.MAX_SEARCH_LEN)}”`,
        clear: () => setSearchQuery(""),
      });
    }
    if (origin !== "all") {
      chips.push({
        key: "origin",
        label: t.origins[origin],
        clear: () => setOrigin("all"),
      });
    }
    if (brand !== "all") {
      chips.push({
        key: "brand",
        label: brand,
        clear: () => setBrand("all"),
      });
    }
    if (location !== "all") {
      chips.push({
        key: "location",
        label: t.locations[location],
        clear: () => setLocation("all"),
      });
    }
    if (isPriceActive) {
      const label =
        priceMin !== null && priceMax !== null
          ? t.filters.rangeFmt(formatUsd(priceMin), formatUsd(priceMax))
          : priceMin !== null
          ? `${t.filters.from} ${formatUsd(priceMin)}`
          : t.filters.upTo(formatUsd(priceMax ?? LIMITS.FILTER_PRICE.max));
      chips.push({
        key: "price",
        label,
        clear: () => {
          setPriceMin(null);
          setPriceMax(null);
        },
      });
    }
    if (isYearActive) {
      const label =
        yearMin !== null && yearMax !== null
          ? t.filters.rangeFmt(String(yearMin), String(yearMax))
          : yearMin !== null
          ? t.filters.fromYear(yearMin)
          : `${t.filters.to} ${yearMax}`;
      chips.push({
        key: "year",
        label,
        clear: () => {
          setYearMin(null);
          setYearMax(null);
        },
      });
    }
    if (isMileageActive && mileageMax !== null) {
      chips.push({
        key: "mileage",
        label: t.filters.upToKm(formatNumberSpaces(mileageMax)),
        clear: () => setMileageMax(null),
      });
    }
    if (customs !== "all") {
      chips.push({
        key: "customs",
        label:
          customs === "cleared"
            ? t.filters.customsCleared
            : t.filters.customsPending,
        clear: () => setCustoms("all"),
      });
    }
    return chips;
  }, [
    favoritesOnly,
    setFavoritesOnly,
    searchQuery,
    setSearchQuery,
    origin,
    brand,
    location,
    priceMin,
    priceMax,
    yearMin,
    yearMax,
    mileageMax,
    isPriceActive,
    isYearActive,
    isMileageActive,
    customs,
    t,
  ]);

  const resetAllFilters = () => {
    setStatus("all");
    setOrigin("all");
    setLocation("all");
    setBrand("all");
    setPriceMin(null);
    setPriceMax(null);
    setYearMin(null);
    setYearMax(null);
    setMileageMax(null);
    setCustoms("all");
    setSort("newest");
    setFavoritesOnly(false);
    setSearchQuery("");
  };

  const handleCopyLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showToast(t.filters.linkCopied, "success");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      showToast(t.filters.linkCopied, "success");
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-5 pt-2 sm:pt-3 pb-8">
      {/* Unified Top Row: Title + Count on left, Liquid Glass Status Bar on right (desktop) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 lg:gap-4">
        <div className="flex items-baseline gap-2.5 shrink-0">
          <h1 className="font-display font-bold text-[22px] sm:text-[26px] leading-tight tracking-[-0.03em] text-[var(--text-primary)]">
            {t.catalogTitle}
          </h1>
          <span className="font-mono-tabular text-[12.5px] font-medium text-[var(--text-tertiary)]">
            {t.liveCountSuffix(filteredCars.length)}
          </span>
        </div>

        {/* Liquid Glass Status Segmented Bar */}
        <div className="-mx-3 px-3 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
          <div
            role="tablist"
            aria-label="Status filter"
            className="liquid-glass inline-flex items-center p-1 rounded-full gap-0.5 min-w-max"
          >
            {VALID_STATUSES.map((st) => {
              const active = status === st;
              const count = statusCounts[st];
              return (
                <button
                  key={st}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setStatus(st)}
                  className={`relative z-10 inline-flex items-center gap-1.5 h-8 px-3 sm:px-3.5 rounded-full text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "text-[var(--text-primary)] font-semibold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="status-pill"
                      transition={PILL_SPRING}
                      className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                    />
                  )}
                  <span>{t.statuses[st]}</span>
                  <span className="font-mono-tabular text-[11px] text-[var(--text-tertiary)]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Decluttered Filter Row — Desktop: Origin strip + only 4 calm controls */}
      <div className="hidden md:flex items-center justify-between gap-3 mt-3.5 pb-1">
        {/* Left: Calm Origin segmented strip */}
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-[var(--bg-control)]">
          {(["all", "dubai", "korea", "usa", "china"] as const).map((code) => {
            const active = origin === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setOrigin(code)}
                className={`relative z-10 h-7.5 px-3 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "text-[var(--text-primary)] font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="origin-pill"
                    transition={PILL_SPRING}
                    className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                  />
                )}
                {t.origins[code]}
              </button>
            );
          })}
        </div>

        {/* Right: Марка + Фильтры popover + Сортировка + Share icon */}
        <div className="flex items-center gap-2 shrink-0">
          <DropdownPill
            value={brand}
            onChange={setBrand}
            ariaLabel={t.filters.brand}
            isActiveValue={brand !== "all"}
            options={[
              { value: "all", label: t.filters.allBrands },
              ...brands.map((b) => ({ value: b, label: b })),
            ]}
          />

          {/* Consolidated Filters Popover */}
          <div ref={desktopFiltersRef} className="relative">
            <button
              type="button"
              onClick={() => setDesktopFiltersOpen((v) => !v)}
              aria-expanded={desktopFiltersOpen}
              className={`h-8.5 px-3 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                popoverFilterCount > 0
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] border-transparent"
                  : "bg-[var(--bg-card)] border-[var(--border-card)] hover:border-[var(--border-card-hover)] text-[var(--text-primary)]"
              }`}
            >
              <SlidersHorizontal strokeWidth={1.6} className="w-3.5 h-3.5" />
              <span>{t.filters.title}</span>
              {popoverFilterCount > 0 && (
                <span className="font-mono-tabular text-[11px] opacity-85">
                  · {popoverFilterCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {desktopFiltersOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={APPLE_SPRING}
                  className="absolute right-0 top-[calc(100%+8px)] z-30 w-[372px] rounded-[22px] liquid-glass-popover p-4 space-y-4"
                >
                  {/* City / Location */}
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)] mb-1.5">
                      {t.filters.location}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(["all", "bishkek", "osh", "in_transit"] as const).map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => setLocation(loc)}
                          className={`h-7.5 px-3 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                            location === loc
                              ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                              : "bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)]"
                          }`}
                        >
                          {loc === "all" ? t.origins.all : t.locations[loc]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price Dual-Thumb Range Slider + Custom Typed Bounds */}
                  <RangeSliderControl
                    mode="range"
                    label={t.filters.priceRange}
                    min={LIMITS.FILTER_PRICE.min}
                    max={LIMITS.FILTER_PRICE.max}
                    hardMin={0}
                    hardMax={LIMITS.FILTER_PRICE.hardMax}
                    step={LIMITS.FILTER_PRICE.step}
                    valueMin={priceMin ?? LIMITS.FILTER_PRICE.min}
                    valueMax={priceMax ?? LIMITS.FILTER_PRICE.max}
                    prefix="$"
                    fromLabel={t.filters.from}
                    toLabel={t.filters.to}
                    maxDigits={6}
                    isModified={isPriceActive}
                    resetLabel={t.filters.reset}
                    onReset={() => {
                      setPriceMin(null);
                      setPriceMax(null);
                    }}
                    onChange={(nextMin, nextMax) => {
                      setPriceMin(nextMin === LIMITS.FILTER_PRICE.min ? null : nextMin);
                      setPriceMax(nextMax === LIMITS.FILTER_PRICE.max ? null : nextMax);
                    }}
                  />

                  {/* Year Dual-Thumb Range Slider + Custom Typed Bounds */}
                  <RangeSliderControl
                    mode="range"
                    label={t.filters.year}
                    min={LIMITS.FILTER_YEAR.min}
                    max={LIMITS.FILTER_YEAR.max}
                    hardMin={LIMITS.FILTER_YEAR.hardMin}
                    hardMax={LIMITS.FILTER_YEAR.hardMax}
                    step={1}
                    valueMin={yearMin ?? LIMITS.FILTER_YEAR.min}
                    valueMax={yearMax ?? LIMITS.FILTER_YEAR.max}
                    fromLabel={t.filters.from}
                    toLabel={t.filters.to}
                    maxDigits={4}
                    isModified={isYearActive}
                    resetLabel={t.filters.reset}
                    onReset={() => {
                      setYearMin(null);
                      setYearMax(null);
                    }}
                    onChange={(nextMin, nextMax) => {
                      setYearMin(nextMin === LIMITS.FILTER_YEAR.min ? null : nextMin);
                      setYearMax(nextMax === LIMITS.FILTER_YEAR.max ? null : nextMax);
                    }}
                  />

                  {/* Mileage Max Slider + Custom Typed Bound */}
                  <RangeSliderControl
                    mode="max"
                    label={t.filters.mileage}
                    min={LIMITS.FILTER_MILEAGE.min}
                    max={LIMITS.FILTER_MILEAGE.max}
                    hardMax={LIMITS.FILTER_MILEAGE.hardMax}
                    step={LIMITS.FILTER_MILEAGE.step}
                    value={mileageMax ?? LIMITS.FILTER_MILEAGE.max}
                    suffix={t.card.km}
                    toLabel={t.filters.to}
                    anyLabel={t.filters.anyMileage}
                    maxDigits={7}
                    isModified={isMileageActive}
                    resetLabel={t.filters.reset}
                    onReset={() => setMileageMax(null)}
                    onChange={(nextMax) => {
                      setMileageMax(nextMax === LIMITS.FILTER_MILEAGE.max ? null : nextMax);
                    }}
                  />

                  {/* Customs */}
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)] mb-1.5">
                      {t.filters.customs}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(["all", "cleared", "pending"] as const).map((val) => {
                        const label =
                          val === "all"
                            ? t.filters.allCustoms
                            : val === "cleared"
                            ? t.filters.customsCleared
                            : t.filters.customsPending;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setCustoms(val)}
                            className={`h-7.5 px-3 rounded-full text-[12px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
                              customs === val
                                ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                                : "bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)]"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Popover Footer */}
                  <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setLocation("all");
                        setPriceMin(null);
                        setPriceMax(null);
                        setYearMin(null);
                        setYearMax(null);
                        setMileageMax(null);
                        setCustoms("all");
                      }}
                      className="text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {t.filters.reset}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDesktopFiltersOpen(false)}
                      className="h-8 px-4 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12px] font-semibold cursor-pointer"
                    >
                      {t.filters.apply} ({filteredCars.length})
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <DropdownPill
            value={sort}
            onChange={(v) => setSort(v as SortOption)}
            ariaLabel={t.filters.sort}
            align="right"
            isActiveValue={sort !== "newest"}
            options={[
              { value: "newest", label: t.filters.sortNewest },
              { value: "price_asc", label: t.filters.sortPriceAsc },
              { value: "price_desc", label: t.filters.sortPriceDesc },
              { value: "year_desc", label: t.filters.sortYearDesc },
            ]}
          />

          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={handleCopyLink}
            aria-label={t.filters.shareCollection}
            title={t.filters.shareCollection}
            className="w-8.5 h-8.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <Link2 strokeWidth={1.6} className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Mobile Filter Strip — scrollable origins + clean Filters pill */}
      <div className="flex md:hidden items-center gap-2 mt-2.5">
        <div className="flex-1 -ml-3 pl-3 overflow-x-auto no-scrollbar flex items-center gap-1.5 pr-1">
          {(["dubai", "korea", "usa", "china"] as const).map((code) => {
            const active = origin === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setOrigin(active ? "all" : code)}
                className={`h-8 px-3 rounded-full text-[12px] font-medium shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                    : "bg-[var(--bg-card)] border border-[var(--border-card)] text-[var(--text-primary)]"
                }`}
              >
                {t.origins[code]}
              </button>
            );
          })}
          {(["bishkek", "osh"] as const).map((loc) => {
            const active = location === loc;
            return (
              <button
                key={loc}
                type="button"
                onClick={() => setLocation(active ? "all" : loc)}
                className={`h-8 px-3 rounded-full text-[12px] font-medium shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                    : "bg-[var(--bg-card)] border border-[var(--border-card)] text-[var(--text-primary)]"
                }`}
              >
                {t.locations[loc]}
              </button>
            );
          })}
        </div>

        <motion.button
          type="button"
          whileTap={TAP_SCALE}
          onClick={() => setSheetOpen(true)}
          className="liquid-glass h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text-primary)] shrink-0 cursor-pointer"
        >
          <SlidersHorizontal strokeWidth={1.7} className="w-3.5 h-3.5" />
          <span>{t.filters.title}</span>
          {mobileFilterCount > 0 && (
            <span className="font-mono-tabular text-[11px] opacity-70">
              {mobileFilterCount}
            </span>
          )}
        </motion.button>
      </div>

      {/* Active Filter Chips Strip — clear spatial coordination */}
      <AnimatePresence>
        {activeChips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-2.5 flex items-center flex-wrap gap-1.5">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1 h-7 pl-2.5 pr-2 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors"
                >
                  <span>{chip.label}</span>
                  <X strokeWidth={1.8} className="w-3 h-3 text-[var(--text-secondary)]" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetAllFilters}
                className="h-7 px-2 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {t.filters.reset}
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="hidden sm:inline-flex items-center gap-1 h-7 px-2.5 ml-auto rounded-full text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-control)] cursor-pointer transition-colors"
              >
                <Link2 strokeWidth={1.6} className="w-3.5 h-3.5" />
                {t.filters.copyLink}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cars Grid */}
      {filteredCars.length > 0 ? (
        <motion.div
          layout
          className="mt-4 sm:mt-4.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredCars.map((car, idx) => (
              <CarCard key={car.id} car={car} index={idx} priority={idx < 3} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 rounded-[26px] showroom-card px-6 py-14 text-center max-w-[460px] mx-auto"
        >
          <h2 className="font-display font-bold text-[18px] text-[var(--text-primary)]">
            {t.filters.emptyTitle}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[var(--text-secondary)]">
            {t.filters.emptyDesc}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              onClick={resetAllFilters}
              className="h-10 px-5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13px] font-semibold cursor-pointer"
            >
              {t.filters.showAll}
            </motion.button>
            <motion.button
              type="button"
              whileTap={TAP_SCALE}
              onClick={() => openRequestModal("buy")}
              className="h-10 px-5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-[13px] font-semibold cursor-pointer transition-colors"
            >
              {t.filters.emptyRequestCta}
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Calm Recently Viewed Rail (hidden on first visit until >= 1 car viewed) */}
      {recentlyViewedCars.length > 0 && (
        <section className="mt-10 sm:mt-12">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display font-bold text-[16px] tracking-[-0.02em] text-[var(--text-primary)]">
              {t.recent.title}
            </h2>
            <button
              type="button"
              onClick={clearRecentlyViewed}
              className="text-[12px] font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {t.recent.clear}
            </button>
          </div>
          <div className="-mx-3 px-3 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
            <div className="grid grid-flow-col auto-cols-[248px] sm:auto-cols-[276px] gap-3">
              {recentlyViewedCars.map((car) => {
                const pair = getPricePair(car.priceUsd, currency, lang, exchangeRate);
                return (
                  <Link
                    key={car.id}
                    href={getCarHref(car.id)}
                    className="showroom-card rounded-[20px] p-1.5 flex items-center gap-2.5 group"
                  >
                    <img
                      src={assetUrl(car.images[0])}
                      alt={`${car.brand} ${car.model}`}
                      className="w-20 aspect-[16/10] rounded-[13px] object-cover shrink-0 bg-[var(--bg-subtle)]"
                    />
                    <div className="min-w-0 pr-1.5">
                      <div className="font-display font-bold text-[13px] text-[var(--text-primary)] truncate group-hover:opacity-75 transition-opacity">
                        {car.brand} {car.model}
                      </div>
                      <div className="font-mono-tabular text-[12px] font-semibold text-[var(--text-secondary)] mt-0.5 truncate">
                        {pair.primary}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Calm Monochrome Sell / Buy Conversion Strip */}
      <section className="mt-8 sm:mt-10 showroom-card rounded-[26px] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display font-bold text-[18px] sm:text-[19px] tracking-[-0.025em] text-[var(--text-primary)]">
            {t.catalogCta.sellTitle}
          </h2>
          <p className="mt-1 text-[13.5px] text-[var(--text-secondary)] max-w-[540px] leading-snug">
            {t.catalogCta.sellDesc}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={() => openRequestModal("sell")}
            className="h-10 px-5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13px] font-semibold whitespace-nowrap cursor-pointer hover:opacity-90 transition-opacity"
          >
            {t.catalogCta.sellBtn}
          </motion.button>
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={() => openRequestModal("buy")}
            className="h-10 px-5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            {t.catalogCta.buyBtn}
          </motion.button>
        </div>
      </section>

      {/* Mobile Filter Bottom Sheet */}
      <FilterBottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        origin={origin}
        setOrigin={setOrigin}
        location={location}
        setLocation={setLocation}
        brand={brand}
        setBrand={setBrand}
        brands={brands}
        priceMin={priceMin}
        priceMax={priceMax}
        setPriceRange={(lo, hi) => {
          setPriceMin(lo);
          setPriceMax(hi);
        }}
        yearMin={yearMin}
        yearMax={yearMax}
        setYearRange={(lo, hi) => {
          setYearMin(lo);
          setYearMax(hi);
        }}
        mileageMax={mileageMax}
        setMileageMax={setMileageMax}
        customs={customs}
        setCustoms={setCustoms}
        sort={sort}
        setSort={setSort}
        resultCount={filteredCars.length}
        onReset={resetAllFilters}
        onCopyLink={handleCopyLink}
      />

      {/* Mobile Floating Liquid Glass Bottom Dock (3 clean non-duplicate items) */}
      <MobileCatalogDock />
    </div>
  );
}
