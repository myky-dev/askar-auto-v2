"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  Maximize2,
  Phone,
  Plane,
  Share2,
  ShieldCheck,
  X,
} from "lucide-react";
import { getManagerById } from "@/data/managers";
import { formatNumberSpaces, getPricePair } from "@/lib/currency";
import { APPLE_SPRING, TAP_SCALE } from "@/lib/motion";
import { assetUrl } from "@/lib/assets";
import { useApp } from "./AppProvider";
import { VerifiedBadge, WhatsAppIcon } from "./BrandIcons";
import { CarCard } from "./CarCard";

export function CarDetailView({ id }: { id: string }) {
  const {
    cars,
    lang,
    currency,
    t,
    favorites,
    toggleFavorite,
    showToast,
    openVerifyModal,
  } = useApp();

  const car = useMemo(() => cars.find((c) => c.id === id) ?? null, [cars, id]);
  const orderedCars = useMemo(
    () => [...cars].sort((a, b) => b.createdOrder - a.createdOrder),
    [cars]
  );
  const currentPos = orderedCars.findIndex((c) => c.id === id);
  const prevCar =
    currentPos >= 0
      ? orderedCars[(currentPos - 1 + orderedCars.length) % orderedCars.length]
      : null;
  const nextCar =
    currentPos >= 0
      ? orderedCars[(currentPos + 1) % orderedCars.length]
      : null;
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [id]);

  useEffect(() => {
    if (!lightboxOpen || !car) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % car.images.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + car.images.length) % car.images.length);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, car]);

  if (!car) {
    return (
      <div className="max-w-[680px] mx-auto px-4 pt-12 pb-20 text-center">
        <div className="showroom-card rounded-[28px] p-10">
          <h1 className="font-display font-bold text-[22px] text-[var(--text-primary)]">
            {t.detail.notFoundTitle}
          </h1>
          <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
            {t.detail.notFoundDesc}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13.5px] font-semibold"
          >
            <ArrowLeft strokeWidth={1.7} className="w-4 h-4" />
            {t.detail.backToCatalog}
          </Link>
        </div>
      </div>
    );
  }

  const manager = getManagerById(car.managerId);
  const title = `${car.brand} ${car.model}`;
  const price = getPricePair(car.priceUsd, currency, lang);
  const isFav = favorites.includes(car.id);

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
  const telHref = `tel:+${manager.whatsapp}`;

  const similarCars = cars
    .filter((c) => c.id !== car.id && c.status === "available")
    .slice(0, 3);

  const handleCopy = async (text: string, toastMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(toastMsg, "success");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      showToast(toastMsg, "success");
    }
  };

  const specs = [
    { label: t.detail.specLabels.year, value: String(car.year), mono: true },
    {
      label: t.detail.specLabels.mileage,
      value: `${formatNumberSpaces(car.mileageKm)} ${t.card.km}`,
      mono: true,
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
    { label: t.detail.specLabels.origin, value: t.origins[car.origin] },
    { label: t.detail.specLabels.location, value: locationLabel },
    {
      label: t.detail.specLabels.customs,
      value: car.customsCleared ? t.card.customsYes : t.card.customsNo,
    },
    {
      label: t.detail.specLabels.color,
      value: lang === "kg" ? car.colorKg : car.colorRu,
    },
    { label: t.detail.specLabels.lot, value: car.lot, mono: true },
  ];

  const totalImgs = car.images.length;
  const safeIdx = Math.min(activeIndex, totalImgs - 1);

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-5 pt-2 sm:pt-4 pb-16">
      {/* Breadcrumb & Lot Coordination Bar */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] min-w-0"
        >
          <Link
            href="/"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0 inline-flex items-center gap-1"
          >
            <ArrowLeft strokeWidth={1.6} className="w-3.5 h-3.5" />
            <span>{t.catalogCrumb}</span>
          </Link>
          <span className="text-[var(--text-tertiary)]">/</span>
          <Link
            href={`/?origin=${car.origin}`}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
          >
            {t.origins[car.origin]}
          </Link>
          <span className="hidden sm:inline text-[var(--text-tertiary)]">/</span>
          <span className="hidden sm:inline font-medium text-[var(--text-primary)] truncate">
            {title}
          </span>
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Prev / Next Lot Arrows (Desktop) */}
          {prevCar && nextCar && orderedCars.length > 1 && (
            <div className="hidden md:flex items-center mr-1 gap-1">
              <Link
                href={`/car/${prevCar.id}`}
                aria-label={t.prevLot}
                title={`${t.prevLot}: ${prevCar.brand} ${prevCar.model}`}
                className="w-8 h-8 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-card-hover)] inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <ChevronLeft strokeWidth={1.7} className="w-4 h-4" />
              </Link>
              <Link
                href={`/car/${nextCar.id}`}
                aria-label={t.nextLot}
                title={`${t.nextLot}: ${nextCar.brand} ${nextCar.model}`}
                className="w-8 h-8 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-card-hover)] inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <ChevronRight strokeWidth={1.7} className="w-4 h-4" />
              </Link>
            </div>
          )}

          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={() => handleCopy(window.location.href, t.detail.shareCopied)}
            aria-label={t.detail.share}
            title={t.detail.share}
            className="h-8 px-3 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-card-hover)] inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            <Share2 strokeWidth={1.6} className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.detail.share}</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={() => toggleFavorite(car.id)}
            aria-label={t.favorites}
            title={t.favorites}
            className="w-8 h-8 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-card-hover)] inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <Heart
              strokeWidth={1.7}
              className={`w-4 h-4 ${
                isFav ? "text-red-500 fill-red-500" : "text-[var(--text-primary)]"
              }`}
            />
          </motion.button>
        </div>
      </div>

      {/* Main 2-Column Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        {/* Left Column: Gallery + Transit + Specs */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {/* Hero Gallery */}
          <div className="showroom-card rounded-[26px] p-1.5">
            <div className="relative aspect-[16/10] w-full rounded-[20px] overflow-hidden bg-[var(--bg-subtle)] group">
              <AnimatePresence mode="sync" initial={false}>
                <motion.img
                  key={car.images[safeIdx]}
                  src={assetUrl(car.images[safeIdx])}
                  alt={`${title} ${car.year} - ${safeIdx + 1}`}
                  initial={{ opacity: 0.35, scale: 1.01 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxOpen(true)}
                  className={`absolute inset-0 w-full h-full object-cover cursor-zoom-in ${
                    car.status === "sold" ? "saturate-[0.3] opacity-85" : ""
                  }`}
                />
              </AnimatePresence>

              {/* Status pill top-left */}
              <div className="absolute top-3 left-3 z-10 pointer-events-none">
                <div className="liquid-glass-badge inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[12px] font-semibold">
                  {car.status === "available" && (
                    <>
                      <span className="w-2 h-2 rounded-full bg-[#10B981] status-dot-live" />
                      <span>
                        {t.statuses.available} • {locationLabel}
                      </span>
                    </>
                  )}
                  {car.status === "in_transit" && (
                    <>
                      <Plane strokeWidth={2} className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
                      <span>
                        {t.statuses.in_transit}
                        {car.transit ? ` • ${t.card.approxDays(car.transit.etaDays)}` : ""}
                      </span>
                    </>
                  )}
                  {car.status === "reserved" && (
                    <>
                      <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                      <span>{t.statuses.reserved}</span>
                    </>
                  )}
                  {car.status === "sold" && (
                    <>
                      <span className="w-2 h-2 rounded-full bg-[#6B7280]" />
                      <span>{t.statuses.sold}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Lightbox expand button top-right */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Fullscreen"
                className="liquid-glass-badge absolute top-3 right-3 z-10 w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer"
              >
                <Maximize2 strokeWidth={1.7} className="w-3.5 h-3.5" />
              </button>

              {/* Arrows */}
              {totalImgs > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + totalImgs) % totalImgs)
                    }
                    aria-label="Previous photo"
                    className="liquid-glass-badge absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft strokeWidth={1.9} className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % totalImgs)}
                    aria-label="Next photo"
                    className="liquid-glass-badge absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight strokeWidth={1.9} className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Counter bottom-right */}
              <div className="liquid-glass-badge absolute bottom-3 right-3 h-7 px-2.5 rounded-full inline-flex items-center font-mono-tabular text-[11.5px] font-semibold">
                {t.detail.photoCount(safeIdx + 1, totalImgs)}
              </div>
            </div>

            {/* Thumbnail Rail */}
            {totalImgs > 1 && (
              <div className="grid grid-cols-4 gap-1.5 mt-1.5">
                {car.images.map((src, idx) => {
                  const active = idx === safeIdx;
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`relative aspect-[16/10] rounded-[14px] overflow-hidden cursor-pointer transition-all ${
                        active
                          ? "ring-2 ring-[var(--accent-primary)] opacity-100"
                          : "opacity-60 hover:opacity-90"
                      }`}
                    >
                      <img
                        src={assetUrl(src)}
                        alt={`${title} thumb ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4-Step Delivery Tracker for In-Transit Cars */}
          {car.status === "in_transit" && car.transit && (
            <div className="showroom-card rounded-[26px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[#F59E0B]/14 text-[#D97706] dark:text-[#FBBF24] flex items-center justify-center">
                    <Plane strokeWidth={1.8} className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="font-display font-bold text-[16px] text-[var(--text-primary)]">
                      {t.detail.trackingTitle}
                    </h2>
                    <p className="text-[12.5px] text-[var(--text-secondary)]">
                      {t.detail.trackingPort}:{" "}
                      <span className="text-[var(--text-primary)] font-medium">
                        {lang === "kg"
                          ? car.transit.currentPointKg
                          : car.transit.currentPointRu}
                      </span>
                    </p>
                  </div>
                </div>
                <span className="font-mono-tabular text-[12px] font-semibold px-3 py-1 rounded-full bg-[#F59E0B]/14 text-[#B45309] dark:text-[#FBBF24]">
                  {t.detail.trackingEta(
                    lang === "kg" ? car.transit.etaDateKg : car.transit.etaDateRu
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {t.detail.steps.map((stepLabel, idx) => {
                  const done = idx < car.transit!.step;
                  const current = idx === car.transit!.step;
                  const displayLabel =
                    idx === 3
                      ? `${
                          car.transit!.destination === "osh"
                            ? t.locations.osh
                            : t.locations.bishkek
                        } (${
                          lang === "kg"
                            ? car.transit!.etaDateKg
                            : car.transit!.etaDateRu
                        })`
                      : stepLabel;

                  return (
                    <div
                      key={stepLabel}
                      className={`rounded-[18px] p-3 border transition-colors ${
                        current
                          ? "bg-[#F59E0B]/10 border-[#F59E0B]/35"
                          : done
                          ? "bg-[#10B981]/8 border-[#10B981]/25"
                          : "bg-[var(--bg-control)] border-[var(--border-hairline)]"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[11px] font-mono-tabular font-bold ${
                            done
                              ? "bg-[#10B981] text-white"
                              : current
                              ? "bg-[#F59E0B] text-white status-dot-live"
                              : "bg-[var(--bg-card)] text-[var(--text-tertiary)] border border-[var(--border-hairline)]"
                          }`}
                        >
                          {done ? <Check strokeWidth={2.5} className="w-3.5 h-3.5" /> : idx + 1}
                        </span>
                      </div>
                      <p
                        className={`text-[12.5px] font-semibold leading-snug ${
                          done || current
                            ? "text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {displayLabel}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 h-[4px] w-full rounded-full bg-[#F59E0B]/16 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${car.transit.progress}%` }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[#F59E0B]"
                />
              </div>
            </div>
          )}

          {/* Specs Grid + VIN Copy */}
          <div className="showroom-card rounded-[26px] p-5 sm:p-6">
            <h2 className="font-display font-bold text-[18px] text-[var(--text-primary)] mb-4">
              {t.detail.specsTitle}
            </h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-0">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="py-3 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5"
                >
                  <span className="text-[12.5px] text-[var(--text-secondary)]">
                    {spec.label}
                  </span>
                  <span
                    className={`text-[13.5px] font-semibold text-[var(--text-primary)] ${
                      spec.mono ? "font-mono-tabular" : ""
                    }`}
                  >
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>

            {/* VIN row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-[var(--bg-control)] border border-[var(--border-hairline)] px-4 py-3">
              <div>
                <div className="text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-[0.04em]">
                  {t.detail.vinLabel}
                </div>
                <div className="font-mono-tabular font-semibold text-[14px] text-[var(--text-primary)] tracking-[0.04em] mt-0.5">
                  {car.vin}
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={() => handleCopy(car.vin, t.detail.vinCopied)}
                className="h-9 px-3.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[12.5px] font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer hover:border-[var(--accent-primary)] transition-colors"
              >
                <Copy strokeWidth={1.7} className="w-3.5 h-3.5" />
                {t.detail.copyVin}
              </motion.button>
            </div>
          </div>

          {/* Expert Note */}
          <div className="showroom-card rounded-[26px] p-5 sm:p-6">
            <h2 className="font-display font-bold text-[15.5px] text-[var(--text-primary)]">
              {t.detail.expertNoteTitle}
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
              {lang === "kg" ? car.expertNoteKg : car.expertNoteRu}
            </p>
          </div>
        </div>

        {/* Right Sticky Column: Price + Manager Card */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="showroom-card rounded-[26px] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--text-secondary)]">
              <span>{t.origins[car.origin]}</span>
              <span>•</span>
              <span>{locationLabel}</span>
              <span>•</span>
              <span className="font-mono-tabular">{car.lot}</span>
            </div>

            <h1 className="mt-1.5 font-display font-extrabold text-[24px] sm:text-[26px] leading-[1.15] tracking-[-0.03em] text-[var(--text-primary)]">
              {title},{" "}
              <span className="font-mono-tabular font-semibold text-[var(--text-secondary)]">
                {car.year}
              </span>
            </h1>

            <div className="mt-4 pb-4 border-b border-[var(--border-hairline)]">
              <div className="font-mono-tabular font-bold text-[32px] leading-none tracking-[-0.035em] text-[var(--text-primary)]">
                {price.primary}
              </div>
              <div className="mt-1.5 font-mono-tabular text-[13.5px] font-medium text-[var(--text-secondary)]">
                {price.secondary} ·{" "}
                <span className="font-sans">
                  {car.customsCleared ? t.card.customsYes : t.card.customsNo}
                </span>
              </div>
            </div>

            {/* Official Manager Block */}
            <div className="mt-4">
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)] mb-3">
                {t.detail.managerTitle}
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={assetUrl(manager.avatar)}
                  alt={manager.name}
                  className="w-12 h-12 rounded-full object-cover object-top border border-[var(--border-hairline)] shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-bold text-[15px] text-[var(--text-primary)] truncate">
                      {lang === "kg" ? manager.nameKg : manager.name}
                    </span>
                    <VerifiedBadge className="w-4 h-4 shrink-0" />
                  </div>
                  <div className="text-[12px] text-[var(--text-secondary)] truncate">
                    {manager.branch === "bishkek"
                      ? t.locations.bishkek
                      : t.locations.osh}{" "}
                    · {t.detail.verifiedManager}
                  </div>
                  <div className="font-mono-tabular text-[12px] text-[var(--text-primary)] mt-0.5">
                    {manager.phone}
                  </div>
                </div>
              </div>

              {/* Action CTAs */}
              <div className="mt-4 space-y-2">
                <motion.a
                  whileTap={TAP_SCALE}
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 rounded-full bg-[#25D366] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:brightness-95 transition"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>{t.detail.writeWhatsapp}</span>
                </motion.a>
                <motion.a
                  whileTap={TAP_SCALE}
                  href={telHref}
                  className="w-full h-11 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone strokeWidth={1.7} className="w-4 h-4" />
                  <span>{t.detail.call}</span>
                </motion.a>
              </div>

              <button
                type="button"
                onClick={() => openVerifyModal(manager.phone)}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-1.5 cursor-pointer transition-colors"
              >
                <ShieldCheck strokeWidth={1.6} className="w-3.5 h-3.5 text-[#2563EB]" />
                {t.detail.verifyThisNumber}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Available Cars */}
      {similarCars.length > 0 && (
        <section className="mt-12 sm:mt-14">
          <h2 className="font-display font-bold text-[20px] sm:text-[22px] tracking-[-0.025em] text-[var(--text-primary)] mb-4">
            {t.detail.similarTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {similarCars.map((c, idx) => (
              <CarCard key={c.id} car={c} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Floating Liquid Glass Bottom Dock */}
      <div className="fixed bottom-3 inset-x-3 z-40 lg:hidden flex justify-center pointer-events-none">
        <div className="pointer-events-auto liquid-glass-scrolled rounded-full pl-4 pr-2 py-2 flex items-center justify-between gap-3 w-full max-w-[420px]">
          <div className="min-w-0">
            <div className="font-mono-tabular font-bold text-[17px] leading-none text-[var(--text-primary)]">
              {price.primary}
            </div>
            <div className="font-mono-tabular text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
              {price.secondary}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={telHref}
              aria-label={t.detail.call}
              className="w-10 h-10 rounded-full bg-[var(--bg-control)] border border-[var(--border-hairline)] text-[var(--text-primary)] inline-flex items-center justify-center"
            >
              <Phone strokeWidth={1.7} className="w-4 h-4" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-full bg-[#25D366] text-white text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Gallery Lightbox"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <div className="relative z-10 w-full max-w-[1120px] flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-3 px-1">
                <span className="text-white/90 font-mono-tabular text-[13px] font-semibold px-3 py-1 rounded-full bg-white/10 backdrop-blur-md">
                  {t.detail.photoCount(safeIdx + 1, totalImgs)}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close lightbox"
                  className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/20 text-white inline-flex items-center justify-center backdrop-blur-md cursor-pointer"
                >
                  <X strokeWidth={1.9} className="w-5 h-5" />
                </button>
              </div>
              <div className="relative w-full aspect-[16/10] rounded-[22px] overflow-hidden bg-black">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={car.images[safeIdx]}
                    src={assetUrl(car.images[safeIdx])}
                    alt={`${title} fullscreen ${safeIdx + 1}`}
                    initial={{ opacity: 0, scale: 0.985 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="w-full h-full object-contain"
                  />
                </AnimatePresence>
                {totalImgs > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev - 1 + totalImgs) % totalImgs)
                      }
                      aria-label="Previous"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/14 hover:bg-white/24 text-white inline-flex items-center justify-center backdrop-blur-md cursor-pointer"
                    >
                      <ChevronLeft strokeWidth={2} className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % totalImgs)}
                      aria-label="Next"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/14 hover:bg-white/24 text-white inline-flex items-center justify-center backdrop-blur-md cursor-pointer"
                    >
                      <ChevronRight strokeWidth={2} className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
