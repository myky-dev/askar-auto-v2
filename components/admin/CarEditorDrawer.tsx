"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, RefreshCw, Star, X } from "lucide-react";
import {
  makeCarImages,
  PHOTO_PRESETS,
  type Car,
  type CarLocation,
  type CarStatus,
  type OriginCountry,
} from "@/data/cars";
import { type Lead } from "@/data/leads";
import { assetUrl } from "@/lib/assets";
import { compressImageFile, generateDemoVin } from "@/lib/imageUtils";
import { SHEET_SPRING, TAP_SCALE } from "@/lib/motion";
import { sanitizeDigits, sanitizeVin } from "@/lib/sanitize";
import { useApp } from "../AppProvider";

type CarEditorDrawerProps = {
  open: boolean;
  mode: "create" | "edit" | "from_lead";
  editingCar?: Car | null;
  sourceLead?: Lead | null;
  actor: string;
  onClose: () => void;
};

export function CarEditorDrawer({
  open,
  mode,
  editingCar,
  sourceLead,
  actor,
  onClose,
}: CarEditorDrawerProps) {
  const { managers, addCar, updateCar, linkLeadToCar, t } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const [brand, setBrand] = useState("Toyota");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2024");
  const [priceUsd, setPriceUsd] = useState("25000");
  const [status, setStatus] = useState<CarStatus>("available");
  const [origin, setOrigin] = useState<OriginCountry>("dubai");
  const [location, setLocation] = useState<CarLocation>("bishkek");
  const [customsCleared, setCustomsCleared] = useState(true);
  const [managerId, setManagerId] = useState<string>(managers[0]?.id ?? "askar");
  const [engine, setEngine] = useState("2.5 Бензин");
  const [transmission, setTransmission] = useState("Автомат");
  const [drive, setDrive] = useState("Передний");
  const [mileageKm, setMileageKm] = useState("0");
  const [color, setColor] = useState("Белый");
  const [vin, setVin] = useState("");
  const [noteRu, setNoteRu] = useState("");
  const [noteKg, setNoteKg] = useState("");
  const [images, setImages] = useState<string[]>(makeCarImages("camry-75"));
  const [selectedPreset, setSelectedPreset] = useState<string>("camry-75");

  // Transit fields
  const [transitStep, setTransitStep] = useState<0 | 1 | 2 | 3>(2);
  const [transitProgress, setTransitProgress] = useState(70);
  const [etaDays, setEtaDays] = useState("10");
  const [etaDate, setEtaDate] = useState("30 дек");
  const [currentPoint, setCurrentPoint] = useState("В пути к границе КР");
  const [destination, setDestination] = useState<"bishkek" | "osh">("bishkek");

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && editingCar) {
      setBrand(editingCar.brand);
      setModel(editingCar.model);
      setYear(String(editingCar.year));
      setPriceUsd(String(editingCar.priceUsd));
      setStatus(editingCar.status);
      setOrigin(editingCar.origin);
      setLocation(editingCar.location);
      setCustomsCleared(editingCar.customsCleared);
      setManagerId(editingCar.managerId);
      setEngine(editingCar.engineRu);
      setTransmission(editingCar.transmissionRu);
      setDrive(editingCar.driveRu);
      setMileageKm(String(editingCar.mileageKm));
      setColor(editingCar.colorRu);
      setVin(editingCar.vin);
      setNoteRu(editingCar.expertNoteRu);
      setNoteKg(editingCar.expertNoteKg);
      setImages(editingCar.images);
      if (editingCar.transit) {
        setTransitStep(editingCar.transit.step);
        setTransitProgress(editingCar.transit.progress);
        setEtaDays(String(editingCar.transit.etaDays));
        setEtaDate(editingCar.transit.etaDateRu);
        setCurrentPoint(editingCar.transit.currentPointRu);
        setDestination(editingCar.transit.destination);
      }
    } else if (mode === "from_lead" && sourceLead) {
      const yr = sourceLead.year ?? 2022;
      setBrand(sourceLead.brand || "Toyota");
      setModel(sourceLead.model || sourceLead.desiredCar || "");
      setYear(String(yr));
      setPriceUsd(String(sourceLead.priceUsd ?? 25000));
      setStatus("available");
      setOrigin("korea");
      setLocation(sourceLead.city === "osh" ? "osh" : "bishkek");
      setCustomsCleared(true);
      const cityMgr = managers.find((m) =>
        sourceLead.city === "osh" ? m.branch === "osh" : m.branch === "bishkek"
      );
      setManagerId(cityMgr?.id ?? managers[0]?.id ?? "askar");
      setEngine("2.5 Бензин");
      setTransmission("Автомат");
      setDrive("Передний");
      setMileageKm(String(sourceLead.mileageKm ?? 0));
      setColor("Не указан");
      setVin(generateDemoVin(yr));
      setNoteRu(
        sourceLead.comment ||
          `Принято по заявке ${sourceLead.code}. Проверено менеджером Askar Auto.`
      );
      setNoteKg(
        sourceLead.comment ||
          `${sourceLead.code} өтүнмөсү боюнча кабыл алынды. Askar Auto менеджери тарабынан текшерилди.`
      );
      setImages(
        sourceLead.photos && sourceLead.photos.length > 0
          ? sourceLead.photos
          : makeCarImages("camry-75")
      );
      setSelectedPreset("camry-75");
    } else {
      setBrand("Toyota");
      setModel("");
      setYear("2024");
      setPriceUsd("28500");
      setStatus("available");
      setOrigin("dubai");
      setLocation("bishkek");
      setCustomsCleared(true);
      setManagerId(managers[0]?.id ?? "askar");
      setEngine("2.5 Бензин");
      setTransmission("Автомат");
      setDrive("Передний");
      setMileageKm("12000");
      setColor("Белый");
      setVin(generateDemoVin(2024));
      setNoteRu("Родной окрас, 2 ключа, свежая диагностика Askar Auto.");
      setNoteKg("Боёгу заводдон, 2 ачкыч, Askar Auto диагностикасынан өткөн.");
      setImages(makeCarImages("camry-75"));
      setSelectedPreset("camry-75");
      setTransitStep(2);
      setTransitProgress(70);
      setEtaDays("10");
      setEtaDate("30 дек");
      setCurrentPoint("В пути к границе КР");
      setDestination("bishkek");
    }
  }, [open, mode, editingCar, sourceLead, managers]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const compressed = await Promise.all(
        Array.from(files)
          .slice(0, 6)
          .map((f) => compressImageFile(f, 960, 600, 0.78))
      );
      setImages((prev) => [...compressed, ...prev].slice(0, 8));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const applyPreset = (presetId: string) => {
    setSelectedPreset(presetId);
    setImages(makeCarImages(presetId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericYear = Math.min(2026, Math.max(1998, Number(year) || 2024));
    const numericPrice = Math.max(1000, Number(priceUsd.replace(/\D/g, "")) || 20000);
    const numericMileage = Math.max(0, Number(mileageKm.replace(/\D/g, "")) || 0);
    const safeLocation: CarLocation =
      status === "in_transit"
        ? "in_transit"
        : location === "in_transit"
        ? destination
        : location;

    const payload: Omit<Car, "id" | "lot" | "createdOrder"> = {
      brand: brand.trim() || "Toyota",
      model: model.trim() || "Model",
      year: numericYear,
      priceUsd: numericPrice,
      status,
      origin,
      location: safeLocation,
      engineRu: engine.trim() || "2.5 Бензин",
      engineKg: engine.trim() || "2.5 Бензин",
      transmissionRu: transmission.trim() || "Автомат",
      transmissionKg: transmission.trim() || "Автомат",
      driveRu: drive.trim() || "Передний",
      driveKg: drive.trim() || "Алдыңкы",
      mileageKm: numericMileage,
      colorRu: color.trim() || "Белый",
      colorKg: color.trim() || "Ак",
      customsCleared,
      vin: vin.trim().toUpperCase() || generateDemoVin(numericYear),
      expertNoteRu: noteRu.trim() || "Проверен специалистами Askar Auto.",
      expertNoteKg: noteKg.trim() || noteRu.trim() || "Askar Auto тарабынан текшерилген.",
      managerId,
      images: images.length > 0 ? images : makeCarImages("camry-75"),
      transit:
        status === "in_transit"
          ? {
              step: transitStep,
              progress: Math.min(100, Math.max(5, transitProgress)),
              etaDays: Math.max(1, Number(etaDays) || 10),
              etaDateRu: etaDate.trim() || "30 дек",
              etaDateKg: etaDate.trim() || "30-дек",
              destination,
              currentPointRu: currentPoint.trim() || "В пути в КР",
              currentPointKg: currentPoint.trim() || "КРга жолдо",
            }
          : undefined,
    };

    if (mode === "edit" && editingCar) {
      updateCar(editingCar.id, payload, actor);
    } else {
      const created = addCar(payload, actor);
      if (mode === "from_lead" && sourceLead) {
        linkLeadToCar(sourceLead.id, created.id, actor);
      }
    }
    onClose();
  };

  const title =
    mode === "edit"
      ? t.admin.editorEditTitle
      : mode === "from_lead"
      ? t.admin.editorLeadTitle
      : t.admin.modalTitle;

  const pillClass = (active: boolean) =>
    `h-8 px-3 rounded-full text-[12px] font-medium cursor-pointer transition-colors whitespace-nowrap ${
      active
        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
        : "bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)]"
    }`;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/35 dark:bg-black/65 backdrop-blur-sm"
          />

          <motion.form
            onSubmit={handleSubmit}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={SHEET_SPRING}
            className="relative z-10 w-full max-w-[560px] h-full liquid-glass-popover flex flex-col border-l border-[var(--border-hairline)]"
          >
            {/* Header */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--border-hairline)] shrink-0">
              <div>
                <h2 className="font-display font-bold text-[19px] text-[var(--text-primary)]">
                  {title}
                </h2>
                {mode === "from_lead" && sourceLead && (
                  <p className="text-[12px] text-[var(--text-secondary)] font-mono-tabular mt-0.5">
                    {sourceLead.code} · {sourceLead.name} · {sourceLead.phone}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] inline-flex items-center justify-center cursor-pointer"
              >
                <X strokeWidth={1.8} className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {mode === "from_lead" && (
                <div className="rounded-[14px] bg-[var(--bg-control)] border border-[var(--border-card-hover)] px-3.5 py-2.5 text-[12px] text-[var(--text-primary)] leading-snug">
                  {t.admin.leadVerifyBanner}
                </div>
              )}
              {/* Primary info */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                      {t.admin.fields.brand}
                    </label>
                    <input
                      required
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13.5px] text-[var(--text-primary)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                      {t.admin.fields.model}
                    </label>
                    <input
                      required
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13.5px] text-[var(--text-primary)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                      {t.admin.fields.year}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      value={year}
                      onChange={(e) => setYear(sanitizeDigits(e.target.value, 4))}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                      {t.admin.fields.priceUsd}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={priceUsd}
                      onChange={(e) => setPriceUsd(sanitizeDigits(e.target.value, 6))}
                      className="w-full h-10 px-3.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="text-[11.5px] font-medium text-[var(--text-secondary)] mb-1.5">
                    {t.admin.fields.status}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["available", "in_transit", "reserved", "sold"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatus(st)}
                        className={pillClass(status === st)}
                      >
                        {t.statuses[st]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11.5px] font-medium text-[var(--text-secondary)] mb-1.5">
                    {t.admin.fields.origin}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["dubai", "korea", "china", "usa"] as const).map((o) => (
                      <button
                        key={o}
                        type="button"
                        onClick={() => setOrigin(o)}
                        className={pillClass(origin === o)}
                      >
                        {t.origins[o]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11.5px] font-medium text-[var(--text-secondary)] mb-1.5">
                    {t.admin.fields.location}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(["bishkek", "osh", "in_transit"] as const).map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setLocation(loc)}
                        className={pillClass(location === loc)}
                      >
                        {t.locations[loc]}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCustomsCleared((v) => !v)}
                      className={pillClass(customsCleared)}
                    >
                      {customsCleared ? t.card.customsYes : t.card.customsNo}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-[11.5px] font-medium text-[var(--text-secondary)] mb-1.5">
                    {t.admin.fields.manager}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {managers.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setManagerId(m.id)}
                        className={pillClass(managerId === m.id)}
                      >
                        {m.name} ({m.branch === "bishkek" ? t.locations.bishkek : t.locations.osh})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Transit editor when in_transit */}
              {status === "in_transit" && (
                <div className="p-4 rounded-[18px] bg-[var(--bg-control)] border border-[var(--border-hairline)] space-y-3">
                  <div className="text-[12px] font-semibold text-[var(--text-primary)]">
                    {t.detail.trackingTitle}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {([0, 1, 2, 3] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setTransitStep(st);
                          setTransitProgress(st === 0 ? 25 : st === 1 ? 50 : st === 2 ? 75 : 100);
                        }}
                        className={pillClass(transitStep === st)}
                      >
                        {st + 1}. {t.detail.steps[st]}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={transitProgress}
                      onChange={(e) => setTransitProgress(Number(e.target.value))}
                      className="flex-1 accent-[#F59E0B]"
                    />
                    <span className="font-mono-tabular text-[12.5px] font-semibold w-10 text-right">
                      {transitProgress}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={3}
                      value={etaDays}
                      onChange={(e) => setEtaDays(sanitizeDigits(e.target.value, 3))}
                      placeholder={t.admin.transitDaysPlaceholder}
                      className="h-9 px-3 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-hairline)] font-mono-tabular text-[12.5px] outline-none"
                    />
                    <input
                      value={etaDate}
                      onChange={(e) => setEtaDate(e.target.value)}
                      placeholder="30 дек"
                      className="h-9 px-3 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[12.5px] outline-none"
                    />
                    <input
                      value={currentPoint}
                      onChange={(e) => setCurrentPoint(e.target.value)}
                      placeholder={t.admin.transitPointPlaceholder}
                      className="col-span-2 h-9 px-3 rounded-[10px] bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[12.5px] outline-none"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    {(["bishkek", "osh"] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDestination(d)}
                        className={pillClass(destination === d)}
                      >
                        → {t.locations[d]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Specs */}
              <div className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.engine}
                  </label>
                  <input
                    value={engine}
                    onChange={(e) => setEngine(e.target.value)}
                    className="w-full h-10 px-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.transmission}
                  </label>
                  <input
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    className="w-full h-10 px-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.drive}
                  </label>
                  <input
                    value={drive}
                    onChange={(e) => setDrive(e.target.value)}
                    className="w-full h-10 px-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.mileage}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={7}
                    value={mileageKm}
                    onChange={(e) => setMileageKm(sanitizeDigits(e.target.value, 7))}
                    className="w-full h-10 px-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] font-mono-tabular text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.color}
                  </label>
                  <input
                    value={color}
                    maxLength={40}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full h-10 px-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.vin}
                  </label>
                  <div className="relative">
                    <input
                      value={vin}
                      maxLength={17}
                      onChange={(e) => setVin(sanitizeVin(e.target.value))}
                      className="w-full h-10 pl-3 pr-9 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] font-mono-tabular text-[12.5px] uppercase outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setVin(generateDemoVin(Number(year) || 2024))}
                      aria-label="Generate VIN"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-[var(--bg-control)] inline-flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
                    >
                      <RefreshCw strokeWidth={1.7} className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Photos */}
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">
                    {t.admin.photosCount(images.length)}
                  </span>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="h-8 px-3 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ImagePlus strokeWidth={1.6} className="w-3.5 h-3.5" />
                    <span>{uploading ? "..." : t.admin.fields.uploadPhotos}</span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => void handleUploadFiles(e.target.files)}
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {images.map((src, idx) => (
                    <div
                      key={`${src.slice(0, 32)}-${idx}`}
                      className="relative aspect-[16/10] rounded-[10px] overflow-hidden border border-[var(--border-hairline)] group"
                    >
                      <img
                        src={assetUrl(src)}
                        alt={`Car photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-start justify-between p-1">
                        {idx > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setImages((prev) => [
                                prev[idx],
                                ...prev.filter((_, i) => i !== idx),
                              ])
                            }
                            title={t.admin.makeCover}
                            className="w-5 h-5 rounded-full bg-black/65 text-white inline-flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer"
                          >
                            <Star strokeWidth={1.8} className="w-3 h-3" />
                          </button>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded-full bg-black/65 text-white text-[9px] font-medium">
                            1
                          </span>
                        )}
                        {images.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove"
                            className="w-5 h-5 rounded-full bg-black/65 text-white inline-flex items-center justify-center cursor-pointer"
                          >
                            <X strokeWidth={2} className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="text-[11px] text-[var(--text-tertiary)] mb-1.5">
                    {t.admin.fields.photoPreset}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {PHOTO_PRESETS.slice(0, 8).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyPreset(p.id)}
                        className={`h-7 px-2.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                          selectedPreset === p.id
                            ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                            : "bg-[var(--bg-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {p.label.split(" (")[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Expert notes */}
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                <div>
                  <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.noteRu}
                  </label>
                  <textarea
                    rows={2}
                    value={noteRu}
                    onChange={(e) => setNoteRu(e.target.value)}
                    className="w-full p-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13px] outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.noteKg}
                  </label>
                  <textarea
                    rows={2}
                    value={noteKg}
                    onChange={(e) => setNoteKg(e.target.value)}
                    className="w-full p-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[13px] outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-[var(--border-hairline)] flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-11 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[13.5px] font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {t.admin.cancel}
              </button>
              <motion.button
                type="submit"
                whileTap={TAP_SCALE}
                className="flex-1 h-11 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13.5px] font-semibold cursor-pointer hover:opacity-90"
              >
                {t.admin.save}
              </motion.button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
