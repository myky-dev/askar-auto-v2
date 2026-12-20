"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { getManagerById } from "@/data/managers";
import { assetUrl } from "@/lib/assets";
import { formatNumberSpaces, getPricePair } from "@/lib/currency";
import { APPLE_SPRING, TAP_SCALE } from "@/lib/motion";
import { getCarHref, useApp } from "./AppProvider";
import { WhatsAppIcon } from "./BrandIcons";

export function CompareModal() {
  const {
    cars,
    managers,
    compareIds,
    isCompareOpen,
    openCompare,
    closeCompare,
    toggleCompare,
    clearCompare,
    currency,
    exchangeRate,
    lang,
    t,
  } = useApp();

  const comparedCars = useMemo(
    () =>
      compareIds
        .map((id) => cars.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [cars, compareIds]
  );

  useEffect(() => {
    if (!isCompareOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCompare();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isCompareOpen, closeCompare]);

  const minPrice = comparedCars.length > 1
    ? Math.min(...comparedCars.map((c) => c.priceUsd))
    : null;
  const minMileage = comparedCars.length > 1
    ? Math.min(...comparedCars.map((c) => c.mileageKm))
    : null;

  return (
    <>
      {/* Floating Compare Pill (appears only when >= 1 car selected) */}
      <AnimatePresence>
        {comparedCars.length > 0 && !isCompareOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={APPLE_SPRING}
            className="fixed bottom-20 md:bottom-6 right-3 sm:right-5 z-40"
          >
            <div className="liquid-glass-scrolled rounded-full pl-2 pr-1.5 py-1.5 flex items-center gap-2">
              <div className="flex -space-x-2">
                {comparedCars.map((c) => (
                  <img
                    key={c.id}
                    src={assetUrl(c.images[0])}
                    alt={c.model}
                    className="w-7 h-7 rounded-full object-cover border-2 border-[var(--bg-card)]"
                  />
                ))}
              </div>
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)] whitespace-nowrap pr-0.5">
                {t.compare.barLabel(comparedCars.length)}
              </span>
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={openCompare}
                className="h-7 px-3 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12px] font-semibold cursor-pointer whitespace-nowrap"
              >
                {t.compare.openBtn}
              </motion.button>
              <button
                type="button"
                onClick={clearCompare}
                aria-label={t.compare.clearBtn}
                className="w-7 h-7 rounded-full hover:bg-[var(--bg-control-hover)] inline-flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
              >
                <X strokeWidth={1.8} className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {isCompareOpen && comparedCars.length > 0 && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2.5 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={t.compare.modalTitle}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeCompare}
              className="absolute inset-0 bg-black/35 dark:bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.97 }}
              transition={APPLE_SPRING}
              className="relative w-full max-w-[920px] max-h-[88dvh] rounded-[28px] liquid-glass-popover flex flex-col overflow-hidden"
            >
              <div className="px-5 py-3.5 flex items-center justify-between border-b border-[var(--border-hairline)] shrink-0">
                <h2 className="font-display font-bold text-[19px] text-[var(--text-primary)]">
                  {t.compare.modalTitle}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2 cursor-pointer"
                  >
                    {t.compare.clearBtn}
                  </button>
                  <button
                    type="button"
                    onClick={closeCompare}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-[var(--bg-control)] inline-flex items-center justify-center cursor-pointer"
                  >
                    <X strokeWidth={1.8} className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto overflow-y-auto p-4">
                <div
                  className="grid gap-4 min-w-[540px]"
                  style={{
                    gridTemplateColumns: `repeat(${comparedCars.length}, minmax(180px, 1fr))`,
                  }}
                >
                  {comparedCars.map((car) => {
                    const price = getPricePair(car.priceUsd, currency, lang, exchangeRate);
                    const mgr = getManagerById(car.managerId, managers);
                    const title = `${car.brand} ${car.model}`;
                    const isBestPrice = minPrice !== null && car.priceUsd === minPrice;
                    const isLowMileage = minMileage !== null && car.mileageKm === minMileage;
                    const waHref = `https://wa.me/${mgr.whatsapp}?text=${encodeURIComponent(
                      t.whatsappMessage(car.lot, title, car.year, price.primary)
                    )}`;

                    const rows = [
                      {
                        label: t.detail.specLabels.year,
                        value: String(car.year),
                        mono: true,
                      },
                      {
                        label: t.detail.specLabels.mileage,
                        value: `${formatNumberSpaces(car.mileageKm)} ${t.card.km}`,
                        mono: true,
                        highlight: isLowMileage ? t.compare.lowestMileage : undefined,
                      },
                      {
                        label: t.detail.specLabels.engine,
                        value: lang === "kg" ? car.engineKg : car.engineRu,
                      },
                      {
                        label: t.detail.specLabels.transmission,
                        value: lang === "kg" ? car.transmissionKg : car.transmissionRu,
                      },
                      {
                        label: t.detail.specLabels.drive,
                        value: lang === "kg" ? car.driveKg : car.driveRu,
                      },
                      {
                        label: t.detail.specLabels.origin,
                        value: t.origins[car.origin],
                      },
                      {
                        label: t.detail.specLabels.location,
                        value: t.locations[car.location],
                      },
                      {
                        label: t.detail.specLabels.customs,
                        value: car.customsCleared ? t.card.customsYes : t.card.customsNo,
                      },
                      {
                        label: t.detail.specLabels.lot,
                        value: car.lot,
                        mono: true,
                      },
                    ];

                    return (
                      <div
                        key={car.id}
                        className="rounded-[20px] bg-[var(--bg-card)] border border-[var(--border-card)] p-2 flex flex-col"
                      >
                        <div className="relative aspect-[16/9] max-h-[170px] rounded-[13px] overflow-hidden bg-[var(--bg-subtle)]">
                          <img
                            src={assetUrl(car.images[0])}
                            alt={title}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => toggleCompare(car.id)}
                            aria-label="Remove"
                            className="liquid-glass-badge absolute top-2 right-2 w-6 h-6 rounded-full inline-flex items-center justify-center cursor-pointer"
                          >
                            <X strokeWidth={2} className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="px-2 pt-2.5 pb-1.5 flex flex-col flex-1">
                          <div className="font-display font-bold text-[15px] text-[var(--text-primary)] truncate">
                            {title}
                          </div>
                          <div className="mt-0.5 flex items-baseline gap-2 flex-wrap">
                            <span className="font-mono-tabular font-bold text-[18px] text-[var(--text-primary)]">
                              {price.primary}
                            </span>
                            {isBestPrice && (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full border border-[var(--border-card-hover)] bg-[var(--bg-control)] text-[var(--text-primary)]">
                                <Check strokeWidth={2.2} className="w-2.5 h-2.5" />
                                {t.compare.bestPrice}
                              </span>
                            )}
                          </div>
                          <div className="font-mono-tabular text-[11.5px] text-[var(--text-tertiary)]">
                            {price.secondary}
                          </div>

                          <div className="mt-2 divide-y divide-[var(--border-hairline)] text-[12px]">
                            {rows.map((row) => (
                              <div
                                key={row.label}
                                className="py-1.5 flex items-center justify-between gap-2"
                              >
                                <span className="text-[var(--text-tertiary)] shrink-0">
                                  {row.label}
                                </span>
                                <span
                                  className={`text-right font-medium truncate ${
                                    row.mono ? "font-mono-tabular" : ""
                                  } ${
                                    row.highlight
                                      ? "text-[var(--text-primary)] font-semibold underline decoration-[var(--border-card-hover)] underline-offset-2"
                                      : "text-[var(--text-primary)]"
                                  }`}
                                >
                                  {row.value}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="mt-auto pt-3 flex items-center gap-1.5">
                            <Link
                              href={getCarHref(car.id)}
                              onClick={closeCompare}
                              className="flex-1 h-9 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12px] font-semibold inline-flex items-center justify-center gap-1"
                            >
                              <span>{t.compare.openCar}</span>
                              <ArrowRight strokeWidth={1.7} className="w-3.5 h-3.5" />
                            </Link>
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="WhatsApp"
                              className="w-9 h-9 rounded-full bg-[var(--bg-control)] text-[var(--text-primary)] hover:bg-[#25D366] hover:text-white inline-flex items-center justify-center transition-colors shrink-0"
                            >
                              <WhatsAppIcon className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
