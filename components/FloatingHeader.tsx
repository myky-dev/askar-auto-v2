"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Heart, Moon, Plus, Search, ShieldCheck, SlidersHorizontal, Sun } from "lucide-react";
import { useApp } from "./AppProvider";
import { VerifiedBadge } from "./BrandIcons";
import { CommandSearch } from "./CommandSearch";
import { APPLE_SPRING, PILL_SPRING, TAP_SCALE } from "@/lib/motion";

export function FloatingHeader() {
  const {
    lang,
    setLang,
    currency,
    setCurrency,
    theme,
    toggleTheme,
    t,
    favorites,
    favoritesOnly,
    toggleFavoritesOnly,
    setSearchQuery,
    openVerifyModal,
    openRequestModal,
  } = useApp();

  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const prefsRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  useEffect(() => {
    if (!prefsOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        setPrefsOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPrefsOpen(false);
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, [prefsOpen]);

  const handleFavoritesClick = () => {
    if (pathname !== "/") {
      router.push("/");
      if (!favoritesOnly) toggleFavoritesOnly();
    } else {
      toggleFavoritesOnly();
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 print:hidden ${
          scrolled ? "pt-2 pb-1.5" : "pt-2.5 pb-1.5 sm:pt-3.5"
        }`}
      >
        <div
          className={`mx-auto px-3 sm:px-5 transition-all duration-300 ${
            scrolled ? "max-w-[1280px]" : "max-w-[1360px]"
          }`}
        >
          <div
            className={`flex items-center justify-between gap-2 sm:gap-3 rounded-full transition-all duration-300 ${
              scrolled
                ? "liquid-glass-scrolled px-3.5 py-1.5 sm:px-4 sm:py-2"
                : "liquid-glass px-3.5 py-2 sm:px-4 sm:py-2"
            }`}
          >
            {/* Brand Wordmark */}
            <Link
              href="/"
              onClick={() => {
                if (favoritesOnly) toggleFavoritesOnly();
                setSearchQuery("");
              }}
              className="flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <div className="flex flex-col leading-none">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-bold tracking-[-0.03em] text-[16px] sm:text-[17.5px] text-[var(--text-primary)] whitespace-nowrap">
                    {t.brandName}
                  </span>
                  <VerifiedBadge className="w-[14px] h-[14px] shrink-0" />
                </div>
                <span className="hidden sm:block text-[10.5px] font-medium text-[var(--text-secondary)] tracking-[0.005em] mt-0.5 whitespace-nowrap">
                  {t.brandSub}
                </span>
              </div>
            </Link>

            {/* Desktop Command Search */}
            <CommandSearch mode="desktop" />

            {/* Desktop Right Controls — Calm, unboxed, hairline-separated */}
            <div className="hidden lg:flex items-center gap-1 shrink-0">
              {/* RU / KG */}
              <div
                role="group"
                aria-label={t.language}
                className="relative flex items-center"
              >
                {(["ru", "kg"] as const).map((code) => {
                  const active = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`relative z-10 px-2 h-7 rounded-full text-[11.5px] font-semibold uppercase tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="header-lang-pill"
                          transition={PILL_SPRING}
                          className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                        />
                      )}
                      {code}
                    </button>
                  );
                })}
              </div>

              <span aria-hidden="true" className="w-px h-4 bg-[var(--border-hairline)] mx-1" />

              {/* USD / KGS */}
              <div
                role="group"
                aria-label={t.currency}
                className="relative flex items-center"
              >
                {(["USD", "KGS"] as const).map((code) => {
                  const active = currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`relative z-10 px-2 h-7 rounded-full text-[11.5px] font-mono-tabular font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="header-currency-pill"
                          transition={PILL_SPRING}
                          className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                        />
                      )}
                      {code}
                    </button>
                  );
                })}
              </div>

              <span aria-hidden="true" className="w-px h-4 bg-[var(--border-hairline)] mx-1" />

              {/* Favorites icon */}
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={handleFavoritesClick}
                aria-label={t.favorites}
                title={t.favorites}
                className={`relative flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer ${
                  favoritesOnly && pathname === "/"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-control)]"
                }`}
              >
                <Heart
                  strokeWidth={1.6}
                  className="w-[16px] h-[16px]"
                  fill={favorites.length > 0 && favoritesOnly ? "currentColor" : "none"}
                />
                {favorites.length > 0 && !favoritesOnly && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[9px] font-mono-tabular font-bold flex items-center justify-center leading-none">
                    {favorites.length}
                  </span>
                )}
              </motion.button>

              {/* Theme icon */}
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={toggleTheme}
                aria-label={theme === "light" ? t.dark : t.light}
                title={theme === "light" ? t.dark : t.light}
                className="flex items-center justify-center w-8 h-8 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-control)] transition-colors cursor-pointer"
              >
                {theme === "light" ? (
                  <Moon strokeWidth={1.6} className="w-[16px] h-[16px]" />
                ) : (
                  <Sun strokeWidth={1.6} className="w-[16px] h-[16px]" />
                )}
              </motion.button>

              {/* Restrained Anti-Scam Verification Ghost Button */}
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={() => openVerifyModal("")}
                title={t.verifyPhone}
                className="ml-0.5 flex items-center gap-1.5 h-8 px-2.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-control)] text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors"
              >
                <ShieldCheck strokeWidth={1.65} className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>{t.verifyShort}</span>
              </motion.button>

              {/* Single Primary Conversion Pill */}
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={() => openRequestModal("sell")}
                className="ml-1 flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12px] font-semibold tracking-[-0.01em] whitespace-nowrap cursor-pointer hover:opacity-90 transition-opacity"
              >
                <Plus strokeWidth={2.1} className="w-3.5 h-3.5 shrink-0" />
                <span>{t.submitRequest}</span>
              </motion.button>
            </div>

            {/* Mobile Right Controls — Only 2 spacious controls! */}
            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={() => setMobileSearchOpen(true)}
                aria-label={t.searchShort}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)] cursor-pointer transition-colors"
              >
                <Search strokeWidth={1.7} className="w-[17px] h-[17px]" />
              </motion.button>

              <div ref={prefsRef} className="relative">
                <motion.button
                  type="button"
                  whileTap={TAP_SCALE}
                  onClick={() => setPrefsOpen((v) => !v)}
                  aria-label={t.preferences}
                  aria-expanded={prefsOpen}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[var(--bg-card)]/80 border border-[var(--border-card-hover)] text-[12px] font-mono-tabular font-semibold text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                >
                  <span className="uppercase font-sans">{lang}</span>
                  <span className="opacity-35">·</span>
                  <span>{currency === "USD" ? "$" : "с"}</span>
                  <SlidersHorizontal strokeWidth={1.6} className="w-3 h-3 text-[var(--text-secondary)] ml-0.5" />
                </motion.button>

                <AnimatePresence>
                  {prefsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={APPLE_SPRING}
                      className="absolute right-0 top-[calc(100%+10px)] z-50 w-[236px] rounded-[22px] liquid-glass-popover p-3.5 space-y-3.5"
                    >
                      {/* Language */}
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)] mb-1.5">
                          {t.language}
                        </div>
                        <div className="grid grid-cols-2 p-0.5 rounded-full bg-[var(--bg-control)]">
                          {(["ru", "kg"] as const).map((code) => {
                            const active = lang === code;
                            return (
                              <button
                                key={code}
                                type="button"
                                onClick={() => setLang(code)}
                                className={`relative z-10 h-8 rounded-full text-[12.5px] font-semibold uppercase cursor-pointer ${
                                  active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="mobile-pref-lang"
                                    transition={PILL_SPRING}
                                    className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                                  />
                                )}
                                {code === "ru" ? "Русский" : "Кыргызча"}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Currency */}
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)] mb-1.5">
                          {t.currency}
                        </div>
                        <div className="grid grid-cols-2 p-0.5 rounded-full bg-[var(--bg-control)]">
                          {(["USD", "KGS"] as const).map((code) => {
                            const active = currency === code;
                            return (
                              <button
                                key={code}
                                type="button"
                                onClick={() => setCurrency(code)}
                                className={`relative z-10 h-8 rounded-full text-[12.5px] font-mono-tabular font-semibold cursor-pointer ${
                                  active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="mobile-pref-currency"
                                    transition={PILL_SPRING}
                                    className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                                  />
                                )}
                                {code === "USD" ? "$ USD" : "сом KGS"}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Theme */}
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)] mb-1.5">
                          {t.theme}
                        </div>
                        <div className="grid grid-cols-2 p-0.5 rounded-full bg-[var(--bg-control)]">
                          {(["light", "dark"] as const).map((mode) => {
                            const active = theme === mode;
                            return (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => {
                                  if (theme !== mode) toggleTheme();
                                }}
                                className={`relative z-10 h-8 rounded-full text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                                  active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="mobile-pref-theme"
                                    transition={PILL_SPRING}
                                    className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                                  />
                                )}
                                {mode === "light" ? (
                                  <Sun strokeWidth={1.7} className="w-3.5 h-3.5" />
                                ) : (
                                  <Moon strokeWidth={1.7} className="w-3.5 h-3.5" />
                                )}
                                <span>{mode === "light" ? t.light : t.dark}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Command Search Overlay */}
      <CommandSearch
        mode="mobile"
        mobileOpen={mobileSearchOpen}
        onMobileClose={() => setMobileSearchOpen(false)}
      />
    </>
  );
}
