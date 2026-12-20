"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ImagePlus, Phone, X } from "lucide-react";
import { type OriginCountry } from "@/data/cars";
import {
  type ContactMethod,
  type Lead,
  type LeadCity,
} from "@/data/leads";
import { formatUsd } from "@/lib/currency";
import { compressImageFile } from "@/lib/imageUtils";
import { APPLE_SPRING, PILL_SPRING, TAP_SCALE } from "@/lib/motion";
import { clampInt, LIMITS, sanitizeDigits, sanitizePhone, sanitizeText } from "@/lib/sanitize";
import { canSubmitLead, isValidKgPhone, recordLeadSubmit } from "@/lib/security";
import { useApp, type RequestTab } from "./AppProvider";
import { WhatsAppIcon } from "./BrandIcons";
import { RangeSliderControl } from "./RangeSliderControl";

export function SubmitRequestModal() {
  const {
    isRequestModalOpen,
    requestModalTab,
    requestModalContextCar,
    closeRequestModal,
    addLead,
    managers,
    lang,
    t,
  } = useApp();

  const [tab, setTab] = useState<RequestTab>("sell");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<Lead | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Common
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [contactMethod, setContactMethod] = useState<ContactMethod>("whatsapp");
  const [city, setCity] = useState<LeadCity>("bishkek");
  const [comment, setComment] = useState("");

  // Sell fields
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2022");
  const [priceUsd, setPriceUsd] = useState("");
  const [mileageKm, setMileageKm] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);

  // Buy fields
  const [desiredCar, setDesiredCar] = useState("");
  const [origin, setOrigin] = useState<OriginCountry | "any" | "local">("any");
  const [budgetMin, setBudgetMin] = useState(20000);
  const [budgetMax, setBudgetMax] = useState(40000);
  const [buyYearMin, setBuyYearMin] = useState(2020);
  const [buyYearMax, setBuyYearMax] = useState(2025);

  useEffect(() => {
    if (isRequestModalOpen) {
      setTab(requestModalTab);
      setError("");
      setSubmitted(null);
      setHoneypot("");
      if (requestModalContextCar) {
        setDesiredCar(
          `${requestModalContextCar.brand} ${requestModalContextCar.model}, ${requestModalContextCar.year} (${requestModalContextCar.lot})`
        );
        setOrigin(requestModalContextCar.origin);
      } else {
        setDesiredCar("");
      }
    }
  }, [isRequestModalOpen, requestModalTab, requestModalContextCar]);

  useEffect(() => {
    if (!isRequestModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRequestModal();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isRequestModalOpen, closeRequestModal]);

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const slots = Math.max(0, 3 - photos.length);
      const selected = Array.from(files).slice(0, slots);
      const compressed = await Promise.all(
        selected.map((file) => compressImageFile(file, 800, 500, 0.72))
      );
      setPhotos((prev) => [...prev, ...compressed].slice(0, 3));
    } catch {
      setError(t.request.invalidFile);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const resetForm = () => {
    setName("");
    setPhone("");
    setComment("");
    setBrand("");
    setModel("");
    setPriceUsd("");
    setMileageKm("");
    setPhotos([]);
    setDesiredCar("");
    setError("");
    setSubmitted(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Silent honeypot protection against bots
    if (honeypot.trim().length > 0) {
      closeRequestModal();
      return;
    }

    const cooldown = canSubmitLead();
    if (!cooldown.ok) {
      setError(t.request.cooldownError(cooldown.waitSec));
      return;
    }

    if (!name.trim()) {
      setError(t.request.requiredError);
      return;
    }
    if (!isValidKgPhone(phone)) {
      setError(t.request.invalidPhone);
      return;
    }

    if (tab === "sell" && (!brand.trim() || !model.trim())) {
      setError(t.request.requiredError);
      return;
    }
    if (tab === "buy" && !desiredCar.trim()) {
      setError(t.request.requiredError);
      return;
    }

    const formattedBudget = `${formatUsd(budgetMin)} – ${formatUsd(budgetMax)}`;
    const safeYear = clampInt(Number(year), LIMITS.FILTER_YEAR.hardMin, LIMITS.FILTER_YEAR.hardMax, 2022);
    const safePrice = priceUsd
      ? clampInt(Number(sanitizeDigits(priceUsd, 6)), LIMITS.CAR_PRICE.min, LIMITS.CAR_PRICE.max, 20000)
      : undefined;
    const safeMileage = mileageKm
      ? clampInt(Number(sanitizeDigits(mileageKm, 7)), 0, LIMITS.FILTER_MILEAGE.hardMax, 0)
      : undefined;

    const created = addLead(
      tab === "sell"
        ? {
            type: "sell",
            name: sanitizeText(name, 64),
            phone: sanitizePhone(phone),
            contactMethod,
            city,
            brand: sanitizeText(brand, 40),
            model: sanitizeText(model, 60),
            year: safeYear,
            priceUsd: safePrice,
            mileageKm: safeMileage,
            photos: photos.length > 0 ? photos : undefined,
            comment: sanitizeText(comment, LIMITS.MAX_LONG_TEXT) || undefined,
          }
        : {
            type: "buy",
            name: sanitizeText(name, 64),
            phone: sanitizePhone(phone),
            contactMethod,
            city,
            desiredCar: `${sanitizeText(desiredCar, 80)} (${buyYearMin}–${buyYearMax})`,
            origin,
            budgetRange: formattedBudget,
            comment: sanitizeText(comment, LIMITS.MAX_LONG_TEXT) || undefined,
          }
    );

    recordLeadSubmit();
    setSubmitted(created);
  };

  const primaryManager =
    managers.find((m) => (city === "osh" ? m.branch === "osh" : m.branch === "bishkek")) ??
    managers[0];

  const successWaText = submitted
    ? encodeURIComponent(
        lang === "kg"
          ? submitted.type === "sell"
            ? `Саламатсызбы, Askar Auto! ${submitted.code} өтүнмөсү (сатуу): ${submitted.brand} ${submitted.model} ${submitted.year || ""}${submitted.priceUsd ? `, $${submitted.priceUsd}` : ""}. Менин атым ${submitted.name}.`
            : `Саламатсызбы, Askar Auto! ${submitted.code} өтүнмөсү (тандоо): ${submitted.desiredCar}, бюджет ${submitted.budgetRange}. Менин атым ${submitted.name}.`
          : submitted.type === "sell"
          ? `Здравствуйте, Askar Auto! Заявка ${submitted.code} (продажа): ${submitted.brand} ${submitted.model} ${submitted.year || ""}${submitted.priceUsd ? `, $${submitted.priceUsd}` : ""}. Меня зовут ${submitted.name}.`
          : `Здравствуйте, Askar Auto! Заявка ${submitted.code} (подбор): ${submitted.desiredCar}, бюджет ${submitted.budgetRange}. Меня зовут ${submitted.name}.`
      )
    : "";

  return (
    <AnimatePresence>
      {isRequestModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2.5 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="request-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeRequestModal}
            className="absolute inset-0 bg-black/35 dark:bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={APPLE_SPRING}
            className="relative w-full max-w-[520px] max-h-[90dvh] rounded-[28px] liquid-glass-popover flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 pt-5 pb-3.5 flex items-start justify-between gap-3 shrink-0 border-b border-[var(--border-hairline)]">
              <div>
                <h2
                  id="request-modal-title"
                  className="font-display font-bold text-[19px] leading-tight text-[var(--text-primary)]"
                >
                  {t.request.title}
                </h2>
                <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                  {t.request.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={closeRequestModal}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] inline-flex items-center justify-center text-[var(--text-primary)] shrink-0 cursor-pointer transition-colors"
              >
                <X strokeWidth={1.7} className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] inline-flex items-center justify-center mx-auto">
                  <CheckCircle2 strokeWidth={1.8} className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-[20px] text-[var(--text-primary)]">
                    {t.request.successTitle(submitted.code)}
                  </h3>
                  <p className="text-[13.5px] text-[var(--text-secondary)] mt-1.5 max-w-[360px] mx-auto leading-relaxed">
                    {t.request.successDesc}
                  </p>
                </div>
                <div className="pt-2 space-y-2">
                  {primaryManager && (
                    <a
                      href={`https://wa.me/${primaryManager.whatsapp}?text=${successWaText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-11 rounded-full bg-[#25D366] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:brightness-95 transition"
                    >
                      <WhatsAppIcon className="w-4.5 h-4.5" />
                      <span>{t.request.successWhatsapp}</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      closeRequestModal();
                    }}
                    className="w-full h-10 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[13px] font-semibold text-[var(--text-primary)] cursor-pointer transition-colors"
                  >
                    {t.request.successDone}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex flex-col flex-1 overflow-hidden"
              >
                {/* Honeypot anti-bot field */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="px-5 pt-4 pb-6 overflow-y-auto space-y-4">
                  {/* Smooth 2-Tab Switcher */}
                  <div className="grid grid-cols-2 p-1 rounded-full bg-[var(--bg-control)]">
                    {(["sell", "buy"] as const).map((code) => {
                      const active = tab === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setTab(code);
                            setError("");
                          }}
                          className={`relative z-10 h-9 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? "text-[var(--text-primary)]"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="request-tab-pill"
                              transition={PILL_SPRING}
                              className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                            />
                          )}
                          {code === "sell" ? t.request.tabSell : t.request.tabBuy}
                        </button>
                      );
                    })}
                  </div>

                  {tab === "sell" ? (
                    <div className="space-y-3.5">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                            {t.request.brandLabel} *
                          </label>
                          <input
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder={t.request.brandPlaceholder}
                            className="w-full h-10 px-3.5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13.5px] text-[var(--text-primary)] outline-none transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                            {t.request.modelLabel} *
                          </label>
                          <input
                            value={model}
                            onChange={(e) => setModel(e.target.value)}
                            placeholder={t.request.modelPlaceholder}
                            className="w-full h-10 px-3.5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13.5px] text-[var(--text-primary)] outline-none transition-colors"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 items-end">
                        <div>
                          <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                            {t.request.yearLabel}
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            value={year}
                            onChange={(e) => setYear(sanitizeDigits(e.target.value, 4))}
                            className="w-full h-10 px-3 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                            {t.request.priceLabel}
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={priceUsd}
                            onChange={(e) => setPriceUsd(sanitizeDigits(e.target.value, 6))}
                            placeholder="23 500"
                            className="w-full h-10 px-3 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                            {t.request.mileageLabel}
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={7}
                            value={mileageKm}
                            onChange={(e) => setMileageKm(sanitizeDigits(e.target.value, 7))}
                            placeholder="45 000"
                            className="w-full h-10 px-3 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                          />
                        </div>
                      </div>

                      {/* Optional photo upload */}
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 mb-1.5">
                          <label className="text-[11.5px] font-medium text-[var(--text-secondary)]">
                            {t.request.photosLabel}
                          </label>
                          <span className="text-[11px] text-[var(--text-tertiary)]">
                            {t.request.photosHint}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {photos.map((src, idx) => (
                            <div
                              key={idx}
                              className="relative w-20 aspect-[16/10] rounded-[10px] overflow-hidden border border-[var(--border-hairline)]"
                            >
                              <img
                                src={src}
                                alt={`Photo ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setPhotos((prev) => prev.filter((_, i) => i !== idx))
                                }
                                aria-label="Remove photo"
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white inline-flex items-center justify-center cursor-pointer"
                              >
                                <X strokeWidth={2} className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                          {photos.length < 3 && (
                            <button
                              type="button"
                              onClick={() => fileRef.current?.click()}
                              disabled={uploading}
                              className="h-[50px] px-3.5 rounded-[12px] border border-dashed border-[var(--border-card-hover)] hover:bg-[var(--bg-control)] text-[12px] font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <ImagePlus strokeWidth={1.6} className="w-4 h-4" />
                              <span>{uploading ? "..." : `${photos.length}/3`}</span>
                            </button>
                          )}
                          <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => handlePhotoUpload(e.target.files)}
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                          {t.request.desiredLabel} *
                        </label>
                        <input
                          value={desiredCar}
                          onChange={(e) => setDesiredCar(e.target.value)}
                          placeholder={t.request.desiredPlaceholder}
                          className="w-full h-10 px-3.5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13.5px] text-[var(--text-primary)] outline-none"
                        />
                      </div>

                      <div>
                        <div className="text-[11.5px] font-medium text-[var(--text-secondary)] mb-1.5">
                          {t.request.originLabel}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { value: "any", label: t.request.originAny },
                            { value: "local", label: t.request.originLocal },
                            { value: "dubai", label: t.origins.dubai },
                            { value: "korea", label: t.origins.korea },
                            { value: "china", label: t.origins.china },
                            { value: "usa", label: t.origins.usa },
                          ].map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setOrigin(opt.value as OriginCountry | "any" | "local")
                              }
                              className={`h-8 px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                                origin === opt.value
                                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                                  : "bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)]"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Dual-Thumb Budget Slider + Custom Typed Bounds */}
                      <RangeSliderControl
                        mode="range"
                        label={t.request.budgetRangeLabel}
                        min={LIMITS.FILTER_PRICE.min}
                        max={LIMITS.FILTER_PRICE.max}
                        hardMin={LIMITS.CAR_PRICE.min}
                        hardMax={LIMITS.FILTER_PRICE.hardMax}
                        step={1000}
                        valueMin={budgetMin}
                        valueMax={budgetMax}
                        prefix="$"
                        fromLabel={t.filters.from}
                        toLabel={t.filters.to}
                        maxDigits={6}
                        onChange={(lo, hi) => {
                          setBudgetMin(lo);
                          setBudgetMax(hi);
                        }}
                      />

                      {/* Dual-Thumb Year Slider + Custom Typed Bounds */}
                      <RangeSliderControl
                        mode="range"
                        label={t.request.yearRangeLabel}
                        min={LIMITS.FILTER_YEAR.min}
                        max={LIMITS.FILTER_YEAR.max}
                        hardMin={LIMITS.FILTER_YEAR.hardMin}
                        hardMax={LIMITS.FILTER_YEAR.hardMax}
                        step={1}
                        valueMin={buyYearMin}
                        valueMax={buyYearMax}
                        fromLabel={t.filters.from}
                        toLabel={t.filters.to}
                        maxDigits={4}
                        onChange={(lo, hi) => {
                          setBuyYearMin(lo);
                          setBuyYearMax(hi);
                        }}
                      />
                    </div>
                  )}

                  {/* City */}
                  <div>
                    <div className="text-[11.5px] font-medium text-[var(--text-secondary)] mb-1.5">
                      {t.request.cityLabel}
                    </div>
                    <div className="flex gap-1.5">
                      {(
                        [
                          { value: "bishkek", label: t.locations.bishkek },
                          { value: "osh", label: t.locations.osh },
                          { value: "other", label: t.request.cityOther },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setCity(opt.value)}
                          className={`h-8 px-3.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                            city === opt.value
                              ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                              : "bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Contact Details */}
                  <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                          {t.request.nameLabel} *
                        </label>
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t.request.namePlaceholder}
                          className="w-full h-10 px-3.5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13.5px] text-[var(--text-primary)] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                          {t.request.phoneLabel} *
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+996 ___ ___ ___"
                          className="w-full h-10 px-3.5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="text-[11.5px] font-medium text-[var(--text-secondary)] mb-1.5">
                        {t.request.contactMethodLabel}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setContactMethod("whatsapp")}
                          className={`h-8 px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            contactMethod === "whatsapp"
                              ? "bg-[#25D366]/16 text-[#15803D] dark:text-[#4ADE80] border border-[#25D366]/35"
                              : "bg-[var(--bg-control)] text-[var(--text-secondary)] border border-transparent"
                          }`}
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5" />
                          <span>{t.request.contactWhatsapp}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setContactMethod("call")}
                          className={`h-8 px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            contactMethod === "call"
                              ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] border border-transparent"
                              : "bg-[var(--bg-control)] text-[var(--text-secondary)] border border-transparent"
                          }`}
                        >
                          <Phone strokeWidth={1.7} className="w-3.5 h-3.5" />
                          <span>{t.request.contactCall}</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                        {t.request.commentLabel}
                      </label>
                      <input
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder={
                          tab === "sell"
                            ? t.request.commentPlaceholderSell
                            : t.request.commentPlaceholderBuy
                        }
                        className="w-full h-10 px-3.5 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13px] text-[var(--text-primary)] outline-none"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-[12.5px] font-medium text-red-600 dark:text-red-400">
                      {error}
                    </p>
                  )}
                </div>

                {/* Footer Submit */}
                <div className="px-5 pt-3 pb-5 border-t border-[var(--border-hairline)] shrink-0">
                  <motion.button
                    type="submit"
                    whileTap={TAP_SCALE}
                    className="w-full h-11 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13.5px] font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    {tab === "sell" ? t.request.submitSell : t.request.submitBuy}
                  </motion.button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
