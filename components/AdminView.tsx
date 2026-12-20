"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Copy,
  LogOut,
  Pencil,
  Plane,
  Plus,
  Search,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import { type Car, type CarLocation, type CarStatus, type OriginCountry } from "@/data/cars";
import { type Lead } from "@/data/leads";
import { assetUrl } from "@/lib/assets";
import { formatUsd } from "@/lib/currency";
import { PILL_SPRING, TAP_SCALE } from "@/lib/motion";
import { LIMITS, sanitizeDigits } from "@/lib/sanitize";
import {
  clearAdminSession,
  loadAdminSession,
  type AdminSession,
} from "@/lib/security";
import { getCarHref, useApp } from "./AppProvider";
import { AdminLoginGate } from "./admin/AdminLoginGate";
import { CarEditorDrawer } from "./admin/CarEditorDrawer";
import { LeadsPanel } from "./admin/LeadsPanel";
import { ManagersPanel } from "./admin/ManagersPanel";
import { SettingsPanel } from "./admin/SettingsPanel";

type AdminTab = "inventory" | "leads" | "managers" | "settings";

const STATUS_OPTIONS: CarStatus[] = ["available", "in_transit", "reserved", "sold"];
const ORIGIN_OPTIONS: OriginCountry[] = ["dubai", "korea", "china", "usa"];

export function AdminView() {
  const {
    cars,
    leads,
    t,
    updateCarStatus,
    updateCarPrice,
    advanceTransitStep,
    duplicateCar,
    deleteCar,
    openStoryModal,
  } = useApp();

  const [session, setSession] = useState<AdminSession | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("inventory");

  // Inventory filters
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CarStatus | "all">("all");
  const [branchFilter, setBranchFilter] = useState<CarLocation | "all">("all");
  const [originFilter, setOriginFilter] = useState<OriginCountry | "all">("all");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit" | "from_lead">("create");
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [sourceLead, setSourceLead] = useState<Lead | null>(null);

  useEffect(() => {
    const loaded = loadAdminSession();
    setSession(loaded);
    if (loaded && loaded.branch !== "all") {
      setBranchFilter(loaded.branch);
    }
    setAuthReady(true);
  }, []);

  useEffect(() => {
    if (session) {
      setBranchFilter(session.branch !== "all" ? session.branch : "all");
    }
  }, [session]);

  const isOwner = session?.role === "owner";

  const orderedCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...cars]
      .sort((a, b) => b.createdOrder - a.createdOrder)
      .filter((c) => {
        if (statusFilter !== "all" && c.status !== statusFilter) return false;
        if (branchFilter !== "all" && c.location !== branchFilter) return false;
        if (originFilter !== "all" && c.origin !== originFilter) return false;
        if (!q) return true;
        return `${c.brand} ${c.model} ${c.lot} ${c.year} ${c.vin} ${t.origins[c.origin]}`
          .toLowerCase()
          .includes(q);
      });
  }, [cars, query, statusFilter, branchFilter, originFilter, t]);

  const originCounts = useMemo(
    () => ({
      dubai: cars.filter((c) => c.origin === "dubai").length,
      korea: cars.filter((c) => c.origin === "korea").length,
      china: cars.filter((c) => c.origin === "china").length,
      usa: cars.filter((c) => c.origin === "usa").length,
    }),
    [cars]
  );

  const counts = useMemo(
    () => ({
      available: cars.filter((c) => c.status === "available").length,
      in_transit: cars.filter((c) => c.status === "in_transit").length,
      reserved: cars.filter((c) => c.status === "reserved").length,
      sold: cars.filter((c) => c.status === "sold").length,
    }),
    [cars]
  );

  const activeInventoryUsd = useMemo(
    () =>
      cars
        .filter((c) => c.status === "available" || c.status === "in_transit")
        .reduce((acc, c) => acc + c.priceUsd, 0),
    [cars]
  );

  const newLeadsCount = useMemo(
    () => leads.filter((l) => l.status === "new").length,
    [leads]
  );

  if (!authReady) {
    return (
      <div className="max-w-[1080px] mx-auto px-4 pt-10">
        <div className="h-[320px] rounded-[26px] bg-black/5 dark:bg-white/5 animate-pulse" />
      </div>
    );
  }

  if (!session) {
    return <AdminLoginGate onAuthenticated={(s) => setSession(s)} />;
  }

  const actor = session.displayName;

  const openCreateDrawer = () => {
    setDrawerMode("create");
    setEditingCar(null);
    setSourceLead(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (car: Car) => {
    setDrawerMode("edit");
    setEditingCar(car);
    setSourceLead(null);
    setDrawerOpen(true);
  };

  const openFromLeadDrawer = (lead: Lead) => {
    setDrawerMode("from_lead");
    setEditingCar(null);
    setSourceLead(lead);
    setDrawerOpen(true);
  };

  const commitPriceEdit = (carId: string) => {
    const parsed = Number(priceDraft.replace(/\D/g, ""));
    if (parsed > 0) updateCarPrice(carId, parsed, actor);
    setEditingPriceId(null);
  };

  const tabs: Array<{ id: AdminTab; label: string; badge?: number }> = [
    { id: "inventory", label: t.admin.tabs.inventory, badge: cars.length },
    { id: "leads", label: t.admin.tabs.leads, badge: newLeadsCount || undefined },
    { id: "managers", label: t.admin.tabs.managers },
    { id: "settings", label: t.admin.tabs.settings },
  ];

  return (
    <div className="max-w-[1140px] mx-auto px-3 sm:px-5 pt-3 pb-24">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12.5px] text-[var(--text-secondary)] mb-1"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowLeft strokeWidth={1.6} className="w-3.5 h-3.5" />
              {t.catalogCrumb}
            </Link>
            <span className="text-[var(--text-tertiary)]">/</span>
            <span className="text-[var(--text-primary)] font-medium">
              {t.admin.title}
            </span>
          </nav>
          <h1 className="font-display font-bold text-[24px] sm:text-[28px] tracking-[-0.03em] text-[var(--text-primary)]">
            {t.admin.title}
          </h1>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
            {session.displayName} ·{" "}
            {session.role === "owner" ? t.admin.roleOwner : t.admin.roleManager}
            {session.branch !== "all" ? ` · ${t.locations[session.branch]}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              clearAdminSession();
              setSession(null);
            }}
            className="h-9 px-3 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-[var(--border-card-hover)] text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut strokeWidth={1.6} className="w-3.5 h-3.5" />
            <span>{t.admin.logout}</span>
          </button>
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={openCreateDrawer}
            className="h-9 px-4 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <Plus strokeWidth={1.9} className="w-4 h-4" />
            <span>{t.admin.addCar}</span>
          </motion.button>
        </div>
      </div>

      {/* Liquid Glass Tab Navigation */}
      <div className="mb-5 overflow-x-auto no-scrollbar">
        <div
          role="tablist"
          className="liquid-glass inline-flex items-center p-1 rounded-full gap-0.5 w-full sm:w-auto justify-between sm:justify-start"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative z-10 h-8.5 px-2.5 sm:px-4 rounded-full text-[11.5px] sm:text-[13px] font-medium inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? "text-[var(--text-primary)] font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-main-tab"
                    transition={PILL_SPRING}
                    className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                  />
                )}
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`font-mono-tabular text-[10.5px] sm:text-[11px] px-1.5 py-0.5 rounded-full leading-none ${
                      tab.id === "leads"
                        ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                        : "text-[var(--text-tertiary)]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "inventory" && (
        <div className="space-y-4">
          {/* Calm Typographic Metrics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter((prev) => (prev === st ? "all" : st))}
                className={`showroom-card rounded-[20px] px-4 py-3 flex items-center justify-between text-left cursor-pointer transition-colors ${
                  statusFilter === st ? "ring-1 ring-[var(--accent-primary)]" : ""
                }`}
              >
                <span className="text-[11.5px] font-medium text-[var(--text-secondary)]">
                  {t.statuses[st]}
                </span>
                <span className="font-mono-tabular font-bold text-[19px] text-[var(--text-primary)]">
                  {counts[st]}
                </span>
              </button>
            ))}
            <div className="col-span-2 lg:col-span-1 showroom-card rounded-[20px] px-4 py-3 flex flex-col justify-center">
              <span className="text-[11px] font-medium text-[var(--text-tertiary)] truncate">
                {t.admin.activeValue}
              </span>
              <span className="font-mono-tabular font-bold text-[17px] text-[var(--text-primary)] mt-0.5">
                {formatUsd(activeInventoryUsd)}
              </span>
            </div>
          </div>

          {/* Search & Filter Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-[360px]">
              <Search
                strokeWidth={1.6}
                className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={query}
                maxLength={LIMITS.MAX_SEARCH_LEN}
                onChange={(e) => setQuery(e.target.value.slice(0, LIMITS.MAX_SEARCH_LEN))}
                placeholder={t.admin.searchPlaceholder}
                className="w-full h-9.5 pl-9 pr-8 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] focus:border-[var(--border-card-hover)] text-[13px] outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full inline-flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
                >
                  <X strokeWidth={1.8} className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["all", "bishkek", "osh", "in_transit"] as const).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setBranchFilter(loc)}
                  className={`h-8 px-3 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                    branchFilter === loc
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                      : "bg-[var(--bg-card)] border border-[var(--border-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {loc === "all" ? t.origins.all : t.locations[loc]}
                </button>
              ))}
            </div>
          </div>

          {/* Calm Origin Stock Breakdown Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {ORIGIN_OPTIONS.map((orig) => {
              const active = originFilter === orig;
              return (
                <button
                  key={orig}
                  type="button"
                  onClick={() => setOriginFilter((prev) => (prev === orig ? "all" : orig))}
                  className={`h-7 px-2.5 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                      : "bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>{t.origins[orig]}</span>
                  <span className={`font-mono-tabular text-[11px] ${active ? "opacity-80" : "text-[var(--text-tertiary)]"}`}>
                    {originCounts[orig]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Cars List */}
          <div className="space-y-2.5">
            {orderedCars.map((car) => {
              const isEditing = editingPriceId === car.id;
              return (
                <motion.div
                  key={car.id}
                  layout="position"
                  className="showroom-card rounded-[22px] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  {/* Left: Thumb + Title + Price */}
                  <div className="flex items-center gap-3 min-w-0">
                    <Link
                      href={getCarHref(car.id)}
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
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                        <span className="font-mono-tabular font-semibold">{car.lot}</span>
                        <span>·</span>
                        <span>{t.origins[car.origin]}</span>
                        <span>·</span>
                        <span>{t.locations[car.location]}</span>
                      </div>
                      <Link
                        href={getCarHref(car.id)}
                        className="font-display font-bold text-[15px] text-[var(--text-primary)] hover:opacity-75 truncate block"
                      >
                        {car.brand} {car.model}, {car.year}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              value={priceDraft}
                              onChange={(e) => setPriceDraft(sanitizeDigits(e.target.value, 6))}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitPriceEdit(car.id);
                                if (e.key === "Escape") setEditingPriceId(null);
                              }}
                              autoFocus
                              className="w-28 h-7 px-2.5 rounded-full bg-[var(--bg-control)] border border-[var(--accent-primary)] font-mono-tabular text-[13px] font-semibold outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => commitPriceEdit(car.id)}
                              aria-label="Save price"
                              className="w-6.5 h-6.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] inline-flex items-center justify-center cursor-pointer"
                            >
                              <Check strokeWidth={2.3} className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingPriceId(null)}
                              aria-label="Cancel"
                              className="w-6.5 h-6.5 rounded-full bg-[var(--bg-control)] inline-flex items-center justify-center cursor-pointer"
                            >
                              <X strokeWidth={2} className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPriceId(car.id);
                              setPriceDraft(String(car.priceUsd));
                            }}
                            className="inline-flex items-center gap-1.5 font-mono-tabular font-bold text-[14.5px] text-[var(--text-primary)] hover:opacity-75 cursor-pointer group"
                          >
                            <span>{formatUsd(car.priceUsd)}</span>
                            <Pencil
                              strokeWidth={1.6}
                              className="w-3 h-3 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)]"
                            />
                          </button>
                        )}
                      </div>
                      {car.status === "in_transit" && car.transit && (
                        <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular font-medium text-[var(--text-secondary)]">
                            <Plane strokeWidth={1.65} className="w-3 h-3" />
                            <span>
                              {car.transit.step + 1}/4 · {car.transit.progress}%
                            </span>
                          </span>
                          <motion.button
                            type="button"
                            whileTap={TAP_SCALE}
                            onClick={() => advanceTransitStep(car.id, actor)}
                            className="h-6 px-2.5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--accent-primary)] border border-[var(--border-card-hover)] hover:border-transparent text-[var(--text-primary)] hover:text-[var(--accent-primary-fg)] text-[11px] font-semibold cursor-pointer transition-colors"
                          >
                            {t.admin.transitNextStep}
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Status Switcher + Quiet Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
                    <div className="grid grid-cols-4 gap-0.5 bg-[var(--bg-control)] p-1 rounded-full">
                      {STATUS_OPTIONS.map((st) => {
                        const active = car.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateCarStatus(car.id, st, actor)}
                            className={`relative z-10 h-7.5 px-2 sm:px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                              active
                                ? "text-[var(--text-primary)]"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId={`admin-status-${car.id}`}
                                transition={PILL_SPRING}
                                className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                              />
                            )}
                            {t.statuses[st]}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-end gap-0.5">
                      <button
                        type="button"
                        onClick={() => openStoryModal(car)}
                        title={t.detail.storyCard}
                        aria-label={t.detail.storyCard}
                        className="w-8 h-8 rounded-full hover:bg-[var(--bg-control)] text-[var(--text-secondary)] hover:text-[#2563EB] inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Smartphone strokeWidth={1.6} className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditDrawer(car)}
                        title={t.admin.editCar}
                        aria-label={t.admin.editCar}
                        className="w-8 h-8 rounded-full hover:bg-[var(--bg-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Pencil strokeWidth={1.6} className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateCar(car.id, actor)}
                        title={t.admin.duplicateCar}
                        aria-label={t.admin.duplicateCar}
                        className="w-8 h-8 rounded-full hover:bg-[var(--bg-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Copy strokeWidth={1.6} className="w-3.5 h-3.5" />
                      </button>
                      {(() => {
                        const canDelete =
                          isOwner || session.branch === "all" || car.location === session.branch;
                        if (!canDelete) {
                          return (
                            <span
                              title={t.admin.ownerOnlyNotice}
                              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[var(--text-tertiary)]/40 cursor-not-allowed"
                            >
                              <Trash2 strokeWidth={1.6} className="w-3.5 h-3.5" />
                            </span>
                          );
                        }
                        return confirmDeleteId === car.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              deleteCar(car.id, actor);
                              setConfirmDeleteId(null);
                            }}
                            className="h-7 px-2.5 rounded-full bg-red-500 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            {t.admin.confirmDelete}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(car.id)}
                            title={t.admin.deleteCar}
                            aria-label={t.admin.deleteCar}
                            className="w-8 h-8 rounded-full hover:bg-red-500/12 text-[var(--text-tertiary)] hover:text-red-500 inline-flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Trash2 strokeWidth={1.6} className="w-3.5 h-3.5" />
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "leads" && (
        <LeadsPanel actor={actor} onPublishLead={openFromLeadDrawer} />
      )}

      {activeTab === "managers" && (
        <ManagersPanel actor={actor} isOwner={isOwner} />
      )}

      {activeTab === "settings" && (
        <SettingsPanel actor={actor} isOwner={isOwner} />
      )}

      <CarEditorDrawer
        open={drawerOpen}
        mode={drawerMode}
        editingCar={editingCar}
        sourceLead={sourceLead}
        actor={actor}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
