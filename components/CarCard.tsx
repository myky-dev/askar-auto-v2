"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Heart, Lock, MapPin, Navigation, Scale } from "lucide-react";
import { type Car } from "@/data/cars";
import { getManagerById } from "@/data/managers";
import { formatNumberSpaces, getPricePair } from "@/lib/currency";
import { GRID_SPRING, TAP_SCALE } from "@/lib/motion";
import { getCarHref, useApp } from "./AppProvider";
import { WhatsAppIcon } from "./BrandIcons";
import { CarImageScrubber } from "./CarImageScrubber";

type CarCardProps = {
  car: Car;
  index?: number;
  priority?: boolean;
};

export function CarCard({ car, index = 0, priority = false }: CarCardProps) {
  const {
    lang,
    currency,
    t,
    managers,
    exchangeRate,
    favorites,
    toggleFavorite,
    compareIds,
    toggleCompare,
  } = useApp();
  const isFav = favorites.includes(car.id);
  const isCompared = compareIds.includes(car.id);
  const manager = getManagerById(car.managerId, managers);
  const title = `${car.brand} ${car.model}`;
  const price = getPricePair(car.priceUsd, currency, lang, exchangeRate);
  const carHref = getCarHref(car.id);

  const engine = lang === "kg" ? car.engineKg : car.engineRu;
  const transmission = lang === "kg" ? car.transmissionKg : car.transmissionRu;
  const originLabel = t.origins[car.origin];
  const locationLabel =
    car.location === "bishkek"
      ? t.locations.bishkek
      : car.location === "osh"
      ? t.locations.osh
      : t.locations.in_transit;

  const waText = encodeURIComponent(
    t.whatsappMessage(car.lot, title, car.year, price.primary)
  );
  const waHref = `https://wa.me/${manager.whatsapp}?text=${waText}`;

  const footerMeta =
    car.status === "in_transit" && car.transit
      ? `${locationLabel} · ${lang === "kg" ? car.transit.etaDateKg : car.transit.etaDateRu}`
      : `${locationLabel} · ${car.customsCleared ? t.card.customsYes : t.card.customsNo}`;

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.14 } }}
      transition={{
        ...GRID_SPRING,
        delay: Math.min(index * 0.02, 0.14),
      }}
      className="group showroom-card rounded-[26px] p-1.5 flex flex-col"
    >
      {/* Concentric inner media container (26 - 6 = 20px) */}
      <div className="relative aspect-[16/10] w-full rounded-[20px] overflow-hidden">
        <Link
          href={carHref}
          aria-label={`${title}, ${car.year}`}
          className="block w-full h-full cursor-pointer"
        >
          <CarImageScrubber
            images={car.images}
            alt={`${title} ${car.year}`}
            sold={car.status === "sold"}
            priority={priority}
          />
        </Link>

        {/* Top-left: Editorial Liquid Glass Status Pill (micro-glyph, zero colored dots) */}
        <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
          <div className="liquid-glass-badge inline-flex items-center gap-1.5 h-6.5 px-2.5 rounded-full text-[11px] font-semibold tracking-[-0.005em] whitespace-nowrap">
            {car.status === "available" && (
              <>
                <MapPin strokeWidth={1.9} className="w-3 h-3 opacity-75 shrink-0" />
                <span>
                  {t.statuses.available} · {locationLabel}
                </span>
              </>
            )}
            {car.status === "in_transit" && (
              <>
                <Navigation strokeWidth={1.9} className="w-3 h-3 opacity-75 shrink-0" />
                <span>
                  {t.statuses.in_transit}
                  {car.transit ? ` · ${t.card.approxDays(car.transit.etaDays)}` : ""}
                </span>
              </>
            )}
            {car.status === "reserved" && (
              <>
                <Lock strokeWidth={1.9} className="w-3 h-3 opacity-75 shrink-0" />
                <span>{t.statuses.reserved}</span>
              </>
            )}
            {car.status === "sold" && (
              <span className="opacity-70">{t.statuses.sold}</span>
            )}
          </div>
        </div>

        {/* Top-right: ONLY Favorite heart button — lets the photo breathe */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(car.id);
            }}
            aria-label={t.favorites}
            className="liquid-glass-badge w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
          >
            <Heart
              strokeWidth={1.7}
              className={`w-3.5 h-3.5 transition-colors ${
                isFav ? "text-red-500 fill-red-500" : "text-[var(--text-primary)]"
              }`}
            />
          </motion.button>
        </div>
      </div>

      {/* Card Body */}
      <div className="px-3.5 pt-3.5 pb-2.5 flex flex-col flex-1">
        <Link href={carHref} className="flex flex-col flex-1">
          {/* Title + subtle right-aligned lot number */}
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display font-bold text-[16.5px] leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)] truncate group-hover:opacity-80 transition-opacity">
              {title},{" "}
              <span className="font-mono-tabular font-medium text-[14.5px] text-[var(--text-secondary)]">
                {car.year}
              </span>
            </h3>
            <span className="font-mono-tabular text-[11px] font-medium text-[var(--text-tertiary)] shrink-0">
              {car.lot}
            </span>
          </div>

          {/* Price Row */}
          <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
            <span className="font-mono-tabular font-bold text-[21px] tracking-[-0.03em] text-[var(--text-primary)] leading-none">
              {price.primary}
            </span>
            <span className="font-mono-tabular text-[12px] font-normal text-[var(--text-tertiary)] leading-none">
              {price.secondary}
            </span>
          </div>

          {/* Single Clean Spec Line */}
          <p className="mt-2.5 text-[12.5px] text-[var(--text-secondary)] leading-snug truncate">
            {engine} · {transmission} ·{" "}
            <span className="font-mono-tabular">
              {formatNumberSpaces(car.mileageKm)} {t.card.km}
            </span>{" "}
            · {originLabel}
          </p>

          {/* Monochrome Precision Transit Telemetry */}
          {car.status === "in_transit" && car.transit && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] font-medium mb-1.5">
                <span className="text-[var(--text-primary)] font-mono-tabular">
                  {t.card.inTransitToKg(car.transit.progress)}
                </span>
                <span className="text-[var(--text-tertiary)] truncate ml-2 font-mono-tabular">
                  {lang === "kg" ? car.transit.etaDateKg : car.transit.etaDateRu}
                </span>
              </div>
              <div className="relative h-[2px] w-full rounded-full bg-[var(--border-hairline)] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${car.transit.progress}%` }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[var(--accent-primary)]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-1/4 w-px bg-[var(--bg-card)]/90"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-1/2 w-px bg-[var(--bg-card)]/90"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-3/4 w-px bg-[var(--bg-card)]/90"
                />
              </div>
            </div>
          )}
        </Link>

        {/* Whisper-clean Hairline Footer — zero heavy black bricks */}
        <div className="mt-auto pt-3.5">
          <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <span className="text-[12px] text-[var(--text-tertiary)] truncate">
              {footerMeta}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={carHref}
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--text-primary)]/80 group-hover:text-[var(--text-primary)] transition-colors mr-0.5"
              >
                <span>{t.card.details}</span>
                <ArrowRight
                  strokeWidth={1.7}
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={(e) => {
                  e.preventDefault();
                  toggleCompare(car.id);
                }}
                aria-label={t.compare.add}
                title={t.compare.add}
                className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isCompared
                    ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-control)]"
                }`}
              >
                <Scale strokeWidth={1.65} className="w-3.5 h-3.5" />
              </motion.button>
              <motion.a
                whileTap={TAP_SCALE}
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t.card.whatsapp} ${title}`}
                title={`${t.card.whatsapp} ${title}`}
                className="w-8 h-8 rounded-full bg-[var(--bg-control)] text-[var(--text-primary)] hover:bg-[#25D366] hover:text-white inline-flex items-center justify-center transition-colors shrink-0"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
