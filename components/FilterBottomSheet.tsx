"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link2, RotateCcw, X } from "lucide-react";
import { type CarLocation, type OriginCountry } from "@/data/cars";
import { useApp } from "./AppProvider";
import { SHEET_SPRING, TAP_SCALE } from "@/lib/motion";

export type SortOption = "newest" | "price_asc" | "price_desc" | "year_desc";
export type CustomsFilter = "all" | "cleared" | "pending";

type FilterBottomSheetProps = {
  open: boolean;
  onClose: () => void;
  origin: OriginCountry | "all";
  setOrigin: (v: OriginCountry | "all") => void;
  location: CarLocation | "all";
  setLocation: (v: CarLocation | "all") => void;
  brand: string;
  setBrand: (v: string) => void;
  brands: string[];
  maxBudget: string;
  setMaxBudget: (v: string) => void;
  minYear: string;
  setMinYear: (v: string) => void;
  customs: CustomsFilter;
  setCustoms: (v: CustomsFilter) => void;
  sort: SortOption;
  setSort: (v: SortOption) => void;
  resultCount: number;
  onReset: () => void;
  onCopyLink: () => void;
};

export function FilterBottomSheet({
  open,
  onClose,
  origin,
  setOrigin,
  location,
  setLocation,
  brand,
  setBrand,
  brands,
  maxBudget,
  setMaxBudget,
  minYear,
  setMinYear,
  customs,
  setCustoms,
  sort,
  setSort,
  resultCount,
  onReset,
  onCopyLink,
}: FilterBottomSheetProps) {
  const { t } = useApp();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.filters.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/35 dark:bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={SHEET_SPRING}
            className="relative w-full max-h-[86dvh] rounded-t-[30px] liquid-glass-scrolled flex flex-col overflow-hidden"
          >
            {/* Drag Handle */}
            <div className="pt-2.5 pb-1 flex justify-center shrink-0">
              <span className="w-10 h-1 rounded-full bg-[var(--text-tertiary)]/40" />
            </div>

            {/* Header */}
            <div className="px-5 py-3 flex items-center justify-between border-b border-[var(--border-hairline)] shrink-0">
              <h2 className="font-display font-bold text-[18px] text-[var(--text-primary)]">
                {t.filters.title}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2 py-1 cursor-pointer"
                >
                  <RotateCcw strokeWidth={1.6} className="w-3.5 h-3.5" />
                  {t.filters.reset}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full bg-[var(--bg-control)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
                >
                  <X strokeWidth={1.8} className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="px-5 py-4 overflow-y-auto space-y-5">
              {/* Origin */}
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
                  {t.filters.origin}
                </label>
                <div className="flex flex-wrap gap-2">
                  {(["all", "dubai", "korea", "usa", "china"] as const).map((code) => {
                    const active = origin === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setOrigin(code)}
                        className={`h-9 px-3.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                            : "bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                        }`}
                      >
                        {code === "all" ? t.origins.all : t.origins[code]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
                  {t.filters.location}
                </label>
                <div className="flex flex-wrap gap-2">
                  {(["all", "bishkek", "osh", "in_transit"] as const).map((loc) => {
                    const active = location === loc;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setLocation(loc)}
                        className={`h-9 px-3.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                            : "bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                        }`}
                      >
                        {t.locations[loc]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Brand */}
              <div>
                <div className="text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
                  {t.filters.brand}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setBrand("all")}
                    className={`h-9 px-3.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                      brand === "all"
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                        : "bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                    }`}
                  >
                    {t.filters.allBrands}
                  </button>
                  {brands.map((b) => {
                    const active = brand === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBrand(b)}
                        className={`h-9 px-3.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                            : "bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sort */}
              <div>
                <div className="text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
                  {t.filters.sort}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { value: "newest", label: t.filters.sortNewest },
                      { value: "price_asc", label: t.filters.sortPriceAsc },
                      { value: "price_desc", label: t.filters.sortPriceDesc },
                      { value: "year_desc", label: t.filters.sortYearDesc },
                    ] as const
                  ).map((opt) => {
                    const active = sort === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSort(opt.value)}
                        className={`h-9 px-3.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                            : "bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Budget */}
              <div>
                <div className="text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
                  {t.filters.budget}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { value: "all", label: t.filters.anyBudget },
                      { value: "25000", label: t.filters.upTo("$25 000") },
                      { value: "35000", label: t.filters.upTo("$35 000") },
                      { value: "45000", label: t.filters.upTo("$45 000") },
                      { value: "65000", label: t.filters.upTo("$65 000") },
                    ] as const
                  ).map((opt) => {
                    const active = maxBudget === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setMaxBudget(opt.value)}
                        className={`h-9 px-3.5 rounded-full text-[12.5px] font-mono-tabular font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                            : "bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Year */}
              <div>
                <div className="text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
                  {t.filters.year}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { value: "all", label: t.filters.anyYear },
                      { value: "2022", label: t.filters.fromYear(2022) },
                      { value: "2023", label: t.filters.fromYear(2023) },
                      { value: "2024", label: t.filters.fromYear(2024) },
                    ] as const
                  ).map((opt) => {
                    const active = minYear === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setMinYear(opt.value)}
                        className={`h-9 px-3.5 rounded-full text-[12.5px] font-mono-tabular font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                            : "bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customs */}
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
                  {t.filters.customs}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["all", "cleared", "pending"] as const).map((val) => {
                    const active = customs === val;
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
                        className={`h-10 px-2 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                          active
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                            : "bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Copy Link */}
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={onCopyLink}
                className="w-full h-11 rounded-full bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13px] font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Link2 strokeWidth={1.7} className="w-4 h-4" />
                {t.filters.copyLink}
              </motion.button>
            </div>

            {/* Footer CTA */}
            <div className="px-5 pt-3 pb-6 border-t border-[var(--border-hairline)] shrink-0">
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={onClose}
                className="w-full h-12 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[14.5px] font-semibold cursor-pointer"
              >
                {t.filters.apply} ({resultCount})
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
