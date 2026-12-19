"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import {
  makeCarImages,
  PHOTO_PRESETS,
  type CarLocation,
  type CarStatus,
  type OriginCountry,
} from "@/data/cars";
import { formatUsd } from "@/lib/currency";
import { APPLE_SPRING, PILL_SPRING, TAP_SCALE } from "@/lib/motion";
import { assetUrl } from "@/lib/assets";
import { useApp } from "./AppProvider";

const STATUS_OPTIONS: CarStatus[] = ["available", "in_transit", "reserved", "sold"];

const STATUS_STYLE: Record<CarStatus, { dot: string; activeBg: string; activeText: string }> = {
  available: {
    dot: "bg-[#10B981]",
    activeBg: "bg-[#10B981]/14 border-[#10B981]/40",
    activeText: "text-[#059669] dark:text-[#34D399]",
  },
  in_transit: {
    dot: "bg-[#F59E0B]",
    activeBg: "bg-[#F59E0B]/14 border-[#F59E0B]/40",
    activeText: "text-[#B45309] dark:text-[#FBBF24]",
  },
  reserved: {
    dot: "bg-[#2563EB]",
    activeBg: "bg-[#2563EB]/14 border-[#2563EB]/40",
    activeText: "text-[#1D4ED8] dark:text-[#60A5FA]",
  },
  sold: {
    dot: "bg-[#6B7280]",
    activeBg: "bg-[#6B7280]/16 border-[#6B7280]/40",
    activeText: "text-[var(--text-primary)]",
  },
};

export function AdminView() {
  const {
    cars,
    t,
    updateCarStatus,
    updateCarPrice,
    addCar,
    resetDemoData,
  } = useApp();

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [query, setQuery] = useState("");

  // New car form state
  const [brand, setBrand] = useState("Toyota");
  const [model, setModel] = useState("Camry 80 SE");
  const [year, setYear] = useState("2024");
  const [priceUsd, setPriceUsd] = useState("28500");
  const [origin, setOrigin] = useState<OriginCountry>("dubai");
  const [location, setLocation] = useState<CarLocation>("bishkek");
  const [status, setStatus] = useState<CarStatus>("available");
  const [engine, setEngine] = useState("2.5 Бензин");
  const [mileage, setMileage] = useState("12000");
  const [customsCleared, setCustomsCleared] = useState(true);
  const [photoPreset, setPhotoPreset] = useState<string>(PHOTO_PRESETS[0].id);

  const orderedCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...cars]
      .sort((a, b) => b.createdOrder - a.createdOrder)
      .filter((c) => {
        if (!q) return true;
        return `${c.brand} ${c.model} ${c.lot} ${c.year} ${t.origins[c.origin]}`
          .toLowerCase()
          .includes(q);
      });
  }, [cars, query, t]);

  const counts = useMemo(
    () => ({
      available: cars.filter((c) => c.status === "available").length,
      in_transit: cars.filter((c) => c.status === "in_transit").length,
      reserved: cars.filter((c) => c.status === "reserved").length,
      sold: cars.filter((c) => c.status === "sold").length,
    }),
    [cars]
  );

  const startPriceEdit = (carId: string, currentPrice: number) => {
    setEditingPriceId(carId);
    setPriceDraft(String(currentPrice));
  };

  const commitPriceEdit = (carId: string) => {
    const parsed = Number(priceDraft.replace(/\D/g, ""));
    if (parsed > 0) updateCarPrice(carId, parsed);
    setEditingPriceId(null);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(1000, Number(priceUsd.replace(/\D/g, "")) || 25000);
    const numericYear = Math.min(2026, Math.max(2005, Number(year) || 2024));
    const numericMileage = Math.max(0, Number(mileage.replace(/\D/g, "")) || 0);

    addCar({
      brand: brand.trim() || "Toyota",
      model: model.trim() || "Camry",
      year: numericYear,
      priceUsd: numericPrice,
      status,
      origin,
      location: status === "in_transit" ? "in_transit" : location === "in_transit" ? "bishkek" : location,
      engineRu: engine.trim() || "2.5 Бензин",
      engineKg: engine.trim() || "2.5 Бензин",
      transmissionRu: "Автомат",
      transmissionKg: "Автомат",
      driveRu: "Передний",
      driveKg: "Алдыңкы",
      mileageKm: numericMileage,
      colorRu: "Белый",
      colorKg: "Ак",
      customsCleared,
      vin: `JTN${numericYear}AA${String(Math.floor(100000 + Math.random() * 899999))}`,
      expertNoteRu:
        "Добавлен через панель менеджера Askar Auto. Доступен к осмотру и проверке по запросу.",
      expertNoteKg:
        "Askar Auto менеджер панели аркылуу кошулду. Суроо боюнча көрүүгө жана текшерүүгө даяр.",
      managerId: location === "osh" ? "nurlan" : "askar",
      images: makeCarImages(photoPreset),
      transit:
        status === "in_transit"
          ? {
              step: 2,
              progress: 70,
              etaDays: 10,
              etaDateRu: "30 дек",
              etaDateKg: "30-дек",
              destination: location === "osh" ? "osh" : "bishkek",
              currentPointRu: "В пути к границе КР",
              currentPointKg: "КР чек арасына жолдо",
            }
          : undefined,
    });
    setAddModalOpen(false);
  };

  return (
    <div className="max-w-[1040px] mx-auto px-3 sm:px-5 pt-3 pb-20">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12.5px] text-[var(--text-secondary)] mb-1.5"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowLeft strokeWidth={1.6} className="w-3.5 h-3.5" />
              {t.catalogCrumb}
            </Link>
            <span className="text-[var(--text-tertiary)]">/</span>
            <span className="text-[var(--text-primary)] font-medium">{t.admin.title}</span>
          </nav>
          <h1 className="font-display font-bold text-[24px] sm:text-[28px] tracking-[-0.03em] text-[var(--text-primary)]">
            {t.admin.title}
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
            {t.admin.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={resetDemoData}
            className="h-9 px-3.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw strokeWidth={1.6} className="w-3.5 h-3.5" />
            <span>{t.admin.resetDemo}</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={() => setAddModalOpen(true)}
            className="h-9 px-4 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <Plus strokeWidth={1.9} className="w-4 h-4" />
            <span>{t.admin.addCar}</span>
          </motion.button>
        </div>
      </div>

      {/* Inline Manager Search */}
      <div className="relative mb-4">
        <Search
          strokeWidth={1.6}
          className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.admin.searchPlaceholder}
          className="w-full sm:max-w-[340px] h-10 pl-9 pr-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] focus:border-[var(--border-card-hover)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear"
            className="absolute right-2.5 sm:left-[308px] sm:right-auto top-1/2 -translate-y-1/2 w-5 h-5 rounded-full inline-flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-control)] cursor-pointer"
          >
            <X strokeWidth={1.8} className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Live Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        {STATUS_OPTIONS.map((st) => (
          <div
            key={st}
            className="showroom-card rounded-[20px] px-4 py-3 flex items-center justify-between"
          >
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--text-secondary)]">
              <span className={`w-2 h-2 rounded-full ${STATUS_STYLE[st].dot}`} />
              {t.statuses[st]}
            </span>
            <span className="font-mono-tabular font-bold text-[19px] text-[var(--text-primary)]">
              {counts[st]}
            </span>
          </div>
        ))}
      </div>

      {/* Cars List */}
      <div className="space-y-3">
        {orderedCars.map((car) => {
          const isEditing = editingPriceId === car.id;
          return (
            <motion.div
              key={car.id}
              layout="position"
              className="showroom-card rounded-[22px] p-3 sm:p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              {/* Left: Thumb + Title + Price */}
              <div className="flex items-center gap-3 min-w-0">
                <Link
                  href={`/car/${car.id}`}
                  className="w-24 aspect-[16/10] rounded-[10px] overflow-hidden shrink-0 bg-[var(--bg-subtle)]"
                >
                  <img
                    src={assetUrl(car.images[0])}
                    alt={`${car.brand} ${car.model}`}
                    className={`w-full h-full object-cover ${
                      car.status === "sold" ? "saturate-[0.3] opacity-75" : ""
                    }`}
                  />
                </Link>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-[11px] font-semibold text-[var(--text-secondary)]">
                      {car.lot}
                    </span>
                    <span className="text-[11px] text-[var(--text-tertiary)]">•</span>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      {t.origins[car.origin]}
                    </span>
                  </div>
                  <Link
                    href={`/car/${car.id}`}
                    className="font-display font-bold text-[15px] text-[var(--text-primary)] hover:opacity-75 truncate block"
                  >
                    {car.brand} {car.model}, {car.year}
                  </Link>

                  {/* Inline Price Editor */}
                  <div className="mt-1 flex items-center gap-1.5">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitPriceEdit(car.id);
                            if (e.key === "Escape") setEditingPriceId(null);
                          }}
                          autoFocus
                          className="w-28 h-7 px-2.5 rounded-full bg-[var(--bg-control)] border border-[var(--accent-primary)] font-mono-tabular text-[13px] font-semibold text-[var(--text-primary)] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitPriceEdit(car.id)}
                          aria-label="Save price"
                          className="w-7 h-7 rounded-full bg-[#10B981] text-white inline-flex items-center justify-center cursor-pointer"
                        >
                          <Check strokeWidth={2.3} className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceId(null)}
                          aria-label="Cancel"
                          className="w-7 h-7 rounded-full bg-[var(--bg-control)] text-[var(--text-secondary)] inline-flex items-center justify-center cursor-pointer"
                        >
                          <X strokeWidth={2} className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startPriceEdit(car.id, car.priceUsd)}
                        className="inline-flex items-center gap-1.5 font-mono-tabular font-bold text-[15px] text-[var(--text-primary)] hover:opacity-75 cursor-pointer group"
                      >
                        <span>{formatUsd(car.priceUsd)}</span>
                        <Pencil
                          strokeWidth={1.7}
                          className="w-3 h-3 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors"
                        />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: 1-tap Status Switcher with liquid layoutId glide */}
              <div className="grid grid-cols-4 gap-0.5 bg-[var(--bg-control)] p-1 rounded-full shrink-0">
                {STATUS_OPTIONS.map((st) => {
                  const active = car.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateCarStatus(car.id, st)}
                      className={`relative z-10 h-8 px-2 sm:px-3 rounded-full text-[11px] sm:text-[11.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? STATUS_STYLE[st].activeText
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={`admin-status-${car.id}`}
                          transition={PILL_SPRING}
                          className={`absolute inset-0 -z-10 rounded-full border ${STATUS_STYLE[st].activeBg}`}
                        />
                      )}
                      {t.statuses[st]}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Add Car Modal */}
      <AnimatePresence>
        {addModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-car-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddModalOpen(false)}
              className="absolute inset-0 bg-black/40 dark:bg-black/65 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleAddSubmit}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={APPLE_SPRING}
              className="relative w-full max-w-[480px] rounded-[28px] liquid-glass-scrolled p-5 sm:p-6 max-h-[88dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h2
                  id="add-car-title"
                  className="font-display font-bold text-[19px] text-[var(--text-primary)]"
                >
                  {t.admin.modalTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full bg-[var(--bg-control)] inline-flex items-center justify-center cursor-pointer"
                >
                  <X strokeWidth={1.8} className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.brand}
                  </label>
                  <input
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.model}
                  </label>
                  <input
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.year}
                  </label>
                  <input
                    type="number"
                    required
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.priceUsd}
                  </label>
                  <input
                    type="number"
                    required
                    value={priceUsd}
                    onChange={(e) => setPriceUsd(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.origin}
                  </label>
                  <select
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value as OriginCountry)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] outline-none"
                  >
                    <option value="dubai">{t.origins.dubai}</option>
                    <option value="korea">{t.origins.korea}</option>
                    <option value="usa">{t.origins.usa}</option>
                    <option value="china">{t.origins.china}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.location}
                  </label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value as CarLocation)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] outline-none"
                  >
                    <option value="bishkek">{t.locations.bishkek}</option>
                    <option value="osh">{t.locations.osh}</option>
                    <option value="in_transit">{t.locations.in_transit}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.status}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CarStatus)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] outline-none"
                  >
                    <option value="available">{t.statuses.available}</option>
                    <option value="in_transit">{t.statuses.in_transit}</option>
                    <option value="reserved">{t.statuses.reserved}</option>
                    <option value="sold">{t.statuses.sold}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.mileage}
                  </label>
                  <input
                    type="number"
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] font-mono-tabular text-[13.5px] text-[var(--text-primary)] outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.engine}
                  </label>
                  <input
                    value={engine}
                    onChange={(e) => setEngine(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11.5px] font-semibold text-[var(--text-secondary)] mb-1">
                    {t.admin.fields.photoPreset}
                  </label>
                  <select
                    value={photoPreset}
                    onChange={(e) => setPhotoPreset(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] outline-none"
                  >
                    {PHOTO_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="col-span-2 flex items-center gap-2 text-[13px] text-[var(--text-primary)] cursor-pointer mt-1">
                  <input
                    type="checkbox"
                    checked={customsCleared}
                    onChange={(e) => setCustomsCleared(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#0C0D10]"
                  />
                  <span>{t.admin.fields.customsCleared}</span>
                </label>
              </div>

              <div className="mt-5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="flex-1 h-11 rounded-full bg-[var(--bg-control)] text-[13.5px] font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
                <motion.button
                  type="submit"
                  whileTap={TAP_SCALE}
                  className="flex-1 h-11 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13.5px] font-semibold cursor-pointer"
                >
                  {t.admin.save}
                </motion.button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
