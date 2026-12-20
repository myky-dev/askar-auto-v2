"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Plus, Search, ShieldCheck, X } from "lucide-react";
import { type CarStatus } from "@/data/cars";
import { getPricePair } from "@/lib/currency";
import { assetUrl } from "@/lib/assets";
import { APPLE_SPRING } from "@/lib/motion";
import { getCarHref, useApp } from "./AppProvider";

const STATUS_DOT: Record<CarStatus, string> = {
  available: "bg-[#10B981]",
  in_transit: "bg-[#F59E0B]",
  reserved: "bg-[#2563EB]",
  sold: "bg-[#6B7280]",
};

type CommandSearchProps = {
  mode: "desktop" | "mobile";
  mobileOpen?: boolean;
  onMobileClose?: () => void;
};

export function CommandSearch({
  mode,
  mobileOpen = false,
  onMobileClose,
}: CommandSearchProps) {
  const {
    cars,
    recentlyViewed,
    currency,
    exchangeRate,
    lang,
    t,
    searchQuery,
    setSearchQuery,
    openVerifyModal,
    openRequestModal,
  } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isOpen = mode === "desktop" ? focused : mobileOpen;

  // Global Cmd/Ctrl+K and "/" shortcut (desktop only)
  useEffect(() => {
    if (mode !== "desktop") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setFocused(true);
      } else if (e.key === "/" && !isEditable) {
        e.preventDefault();
        inputRef.current?.focus();
        setFocused(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode]);

  // Autofocus on mobile overlay open + lock body scroll
  useEffect(() => {
    if (mode !== "mobile") return;
    if (mobileOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      document.body.style.overflow = "hidden";
      return () => {
        window.clearTimeout(timer);
        document.body.style.overflow = "";
      };
    }
  }, [mode, mobileOpen]);

  // Click outside close (desktop)
  useEffect(() => {
    if (mode !== "desktop" || !focused) return;
    const onMouseDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    window.addEventListener("mousedown", onMouseDown);
    return () => window.removeEventListener("mousedown", onMouseDown);
  }, [mode, focused]);

  const trimmed = searchQuery.trim().toLowerCase();

  const recentCars = useMemo(
    () =>
      recentlyViewed
        .slice(0, 3)
        .map((id) => cars.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [recentlyViewed, cars]
  );

  const matches = useMemo(() => {
    if (!trimmed) return [];
    return cars.filter((car) => {
      const hay = `${car.brand} ${car.model} ${car.lot} ${car.year} ${car.vin} ${t.origins[car.origin]} ${t.locations[car.location]}`.toLowerCase();
      return hay.includes(trimmed);
    });
  }, [cars, trimmed, t]);

  const topMatches = matches.slice(0, 5);

  const quickRoutes = useMemo(
    () => [
      { label: t.quickLinks.bishkek, href: "/?status=available&location=bishkek" },
      { label: t.quickLinks.osh, href: "/?status=available&location=osh" },
      { label: t.quickLinks.inTransit, href: "/?status=in_transit" },
      { label: t.quickLinks.dubai, href: "/?origin=dubai" },
      { label: t.quickLinks.korea, href: "/?origin=korea" },
      { label: t.quickLinks.china, href: "/?origin=china" },
      { label: t.quickLinks.usa, href: "/?origin=usa" },
    ],
    [t]
  );

  const closeAll = () => {
    setFocused(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    onMobileClose?.();
  };

  const navigateTo = (href: string, clearQuery = false) => {
    if (clearQuery) setSearchQuery("");
    closeAll();
    router.push(href);
  };

  const applyCatalogSearch = () => {
    const q = searchQuery.trim();
    closeAll();
    if (q) {
      router.push(`/?q=${encodeURIComponent(q)}`);
    } else if (pathname !== "/") {
      router.push("/");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      closeAll();
      return;
    }
    if (!trimmed) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % quickRoutes.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev <= 0 ? quickRoutes.length - 1 : prev - 1));
      } else if (e.key === "Enter" && activeIndex >= 0 && quickRoutes[activeIndex]) {
        e.preventDefault();
        navigateTo(quickRoutes[activeIndex].href, true);
      }
      return;
    }
    if (topMatches.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % topMatches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? topMatches.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && topMatches[activeIndex]) {
        navigateTo(getCarHref(topMatches[activeIndex].id));
      } else {
        applyCatalogSearch();
      }
    }
  };

  const panelContent = (
    <div className="p-2">
      {!trimmed ? (
        <>
          {recentCars.length > 0 && (
            <div className="mb-1.5 pb-2 border-b border-[var(--border-hairline)]">
              <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
                {t.recent.title}
              </div>
              <div className="flex flex-wrap gap-1.5 px-2">
                {recentCars.map((rc) => (
                  <button
                    key={rc.id}
                    type="button"
                    onClick={() => navigateTo(getCarHref(rc.id))}
                    className="h-8 pl-1.5 pr-3 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12px] font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <img
                      src={assetUrl(rc.images[0])}
                      alt={rc.model}
                      className="w-6 h-4 rounded-full object-cover shrink-0"
                    />
                    <span>{rc.model}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
            {t.quickRoutes}
          </div>
          <div className="flex flex-wrap gap-1.5 px-2 pb-2">
            {quickRoutes.map((route, idx) => (
              <button
                key={route.href}
                type="button"
                onClick={() => navigateTo(route.href, true)}
                className={`h-8 px-3 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeIndex === idx
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                    : "bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)]"
                }`}
              >
                {route.label}
              </button>
            ))}
          </div>
          <div className="mt-1 pt-2 border-t border-[var(--border-hairline)] px-1 space-y-0.5">
            <button
              type="button"
              onClick={() => {
                closeAll();
                openRequestModal("sell");
              }}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-[12px] text-[12.5px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-control-hover)] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Plus strokeWidth={1.8} className="w-4 h-4 text-[var(--text-primary)]" />
                {t.catalogCta.sellBtn}
              </span>
              <ArrowRight strokeWidth={1.6} className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
            </button>
            <button
              type="button"
              onClick={() => {
                closeAll();
                openVerifyModal("");
              }}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-[12px] text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-control-hover)] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck strokeWidth={1.6} className="w-4 h-4 text-[#2563EB]" />
                {t.verifyPhone}
              </span>
              <ArrowRight strokeWidth={1.6} className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      ) : topMatches.length > 0 ? (
        <>
          <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
            {t.matchingCars}
          </div>
          <div className="space-y-0.5">
            {topMatches.map((car, idx) => {
              const price = getPricePair(car.priceUsd, currency, lang, exchangeRate);
              const selected = activeIndex === idx;
              return (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => navigateTo(getCarHref(car.id))}
                  className={`w-full flex items-center gap-3 p-2 rounded-[14px] text-left transition-colors cursor-pointer ${
                    selected
                      ? "bg-[var(--bg-control-hover)]"
                      : "hover:bg-[var(--bg-control)]"
                  }`}
                >
                  <img
                    src={assetUrl(car.images[0])}
                    alt={`${car.brand} ${car.model}`}
                    className="w-14 aspect-[16/10] rounded-[9px] object-cover shrink-0 bg-[var(--bg-subtle)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${STATUS_DOT[car.status]}`}
                      />
                      <span className="font-display font-semibold text-[13.5px] text-[var(--text-primary)] truncate">
                        {car.brand} {car.model}
                      </span>
                      <span className="font-mono-tabular text-[11.5px] text-[var(--text-tertiary)] shrink-0">
                        {car.year}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[var(--text-secondary)] truncate font-mono-tabular">
                      {car.lot} · {t.origins[car.origin]}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-tabular font-semibold text-[13px] text-[var(--text-primary)]">
                      {price.primary}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {matches.length > 1 && (
            <button
              type="button"
              onClick={applyCatalogSearch}
              className="mt-1.5 w-full flex items-center justify-between px-3 py-2 rounded-[12px] border-t border-[var(--border-hairline)] text-[12.5px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-control)] transition-colors cursor-pointer"
            >
              <span>{t.showAllMatching(matches.length)}</span>
              <ArrowRight strokeWidth={1.7} className="w-3.5 h-3.5" />
            </button>
          )}
        </>
      ) : (
        <div className="px-3 py-6 text-center text-[13px] text-[var(--text-secondary)]">
          {t.noQuickResults}
        </div>
      )}
    </div>
  );

  if (mode === "desktop") {
    return (
      <div ref={wrapRef} className="relative hidden lg:flex items-center flex-1 max-w-[400px] mx-2">
        <div className="relative w-full">
          <Search
            strokeWidth={1.6}
            className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setFocused(true)}
            onKeyDown={handleKeyDown}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setActiveIndex(-1);
              setFocused(true);
            }}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full h-9 pl-9 pr-14 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] focus:bg-[var(--bg-card)] border border-transparent focus:border-[var(--border-hairline)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] transition-colors outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-control-hover)] cursor-pointer"
            >
              <X strokeWidth={1.8} className="w-3 h-3" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-card)]/70 font-mono-tabular text-[10px] font-medium text-[var(--text-tertiary)]">
              {t.searchHint}
            </kbd>
          )}
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={APPLE_SPRING}
              className="absolute top-[calc(100%+10px)] left-0 right-0 z-50 rounded-[22px] liquid-glass-popover overflow-hidden"
            >
              {panelContent}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Mobile overlay mode
  return (
    <AnimatePresence>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col p-3"
          role="dialog"
          aria-modal="true"
          aria-label={t.searchShort}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAll}
            className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={APPLE_SPRING}
            className="relative z-10 rounded-[26px] liquid-glass-popover overflow-hidden max-h-[82dvh] flex flex-col"
          >
            <div className="p-2.5 flex items-center gap-2 border-b border-[var(--border-hairline)]">
              <div className="relative flex-1">
                <Search
                  strokeWidth={1.6}
                  className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setActiveIndex(-1);
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full h-10 pl-9 pr-8 rounded-full bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-[var(--text-secondary)]"
                  >
                    <X strokeWidth={1.8} className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={closeAll}
                className="h-10 px-3 rounded-full text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
              >
                {t.admin.cancel}
              </button>
            </div>
            <div className="overflow-y-auto">{panelContent}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
