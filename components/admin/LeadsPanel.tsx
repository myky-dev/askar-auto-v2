"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Copy, ExternalLink, MessageSquare, Phone, Trash2 } from "lucide-react";
import {
  cleanPhoneHref,
  formatLeadTime,
  type Lead,
  type LeadStatus,
  type LeadType,
} from "@/data/leads";
import { formatNumberSpaces, formatUsd } from "@/lib/currency";
import { PILL_SPRING, TAP_SCALE } from "@/lib/motion";
import { getCarHref, useApp } from "../AppProvider";
import { WhatsAppIcon } from "../BrandIcons";

const LEAD_STATUS_OPTIONS: LeadStatus[] = [
  "new",
  "in_progress",
  "published",
  "closed",
];

const LEAD_STATUS_STYLE: Record<LeadStatus, string> = {
  new: "text-[#1D4ED8] dark:text-[#60A5FA] bg-[#2563EB]/12 border-[#2563EB]/30",
  in_progress: "text-[#B45309] dark:text-[#FBBF24] bg-[#F59E0B]/14 border-[#F59E0B]/30",
  published: "text-[#059669] dark:text-[#34D399] bg-[#10B981]/14 border-[#10B981]/30",
  closed: "text-[var(--text-secondary)] bg-[var(--bg-subtle)] border-[var(--border-hairline)]",
};

export function LeadsPanel({
  actor,
  onPublishLead,
}: {
  actor: string;
  onPublishLead: (lead: Lead) => void;
}) {
  const { leads, updateLeadStatus, updateLeadNote, deleteLead, lang, t, showToast } = useApp();
  const [typeFilter, setTypeFilter] = useState<LeadType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (typeFilter !== "all" && l.type !== typeFilter) return false;
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      return true;
    });
  }, [leads, typeFilter, statusFilter]);

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = phone;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    showToast(t.detail.phoneCopied, "success");
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-[var(--bg-control)]">
          {(["all", "sell", "buy"] as const).map((tp) => {
            const active = typeFilter === tp;
            return (
              <button
                key={tp}
                type="button"
                onClick={() => setTypeFilter(tp)}
                className={`relative z-10 h-8 px-3 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                  active
                    ? "text-[var(--text-primary)] font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="leads-type-pill"
                    transition={PILL_SPRING}
                    className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                  />
                )}
                {t.admin.leadTypes[tp]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "new", "in_progress", "published"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-8 px-3 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                statusFilter === st
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                  : "bg-[var(--bg-card)] border border-[var(--border-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t.admin.leadStatuses[st]}
            </button>
          ))}
        </div>
      </div>

      {/* Leads List */}
      {filtered.length === 0 ? (
        <div className="showroom-card rounded-[24px] p-10 text-center text-[13.5px] text-[var(--text-secondary)]">
          {t.admin.leadsEmpty}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => {
            const waDigits = cleanPhoneHref(lead.phone);
            const waMsg = encodeURIComponent(
              `Здравствуйте, ${lead.name}! Это Askar Auto по вашей заявке ${lead.code}. Удобно уточнить пару деталей?`
            );
            const cityLabel =
              lead.city === "bishkek"
                ? t.locations.bishkek
                : lead.city === "osh"
                ? t.locations.osh
                : t.request.cityOther;

            return (
              <motion.div
                key={lead.id}
                layout="position"
                className="showroom-card rounded-[22px] p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                      <span className="font-mono-tabular font-semibold text-[var(--text-secondary)]">
                        {lead.code}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          lead.type === "sell"
                            ? "bg-[#10B981]/12 text-[#059669] dark:text-[#34D399]"
                            : "bg-[#2563EB]/12 text-[#1D4ED8] dark:text-[#60A5FA]"
                        }`}
                      >
                        {t.admin.leadTypes[lead.type]}
                      </span>
                      <span className="text-[var(--text-tertiary)]">
                        {cityLabel} · {formatLeadTime(lead.createdAt, lang)}
                      </span>
                    </div>

                    <h3 className="mt-1 font-display font-bold text-[16px] text-[var(--text-primary)]">
                      {lead.type === "sell"
                        ? `${lead.brand ?? ""} ${lead.model ?? ""}${
                            lead.year ? `, ${lead.year}` : ""
                          }`
                        : lead.desiredCar}
                    </h3>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-[var(--text-secondary)]">
                      {lead.type === "sell" ? (
                        <>
                          {lead.priceUsd ? (
                            <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                              {formatUsd(lead.priceUsd)}
                            </span>
                          ) : null}
                          {lead.mileageKm ? (
                            <span className="font-mono-tabular">
                              {formatNumberSpaces(lead.mileageKm)} {t.card.km}
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <>
                          {lead.budgetRange && (
                            <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                              {lead.budgetRange}
                            </span>
                          )}
                          {lead.origin && lead.origin !== "any" && (
                            <span>
                              {lead.origin === "local"
                                ? t.request.originLocal
                                : t.origins[lead.origin]}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {lead.comment && (
                      <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-snug">
                        {lead.comment}
                      </p>
                    )}

                    {/* Internal Manager Note */}
                    {editingNoteId === lead.id ? (
                      <div className="mt-2.5 flex items-center gap-1.5 max-w-[520px]">
                        <input
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              updateLeadNote(lead.id, noteDraft, actor);
                              setEditingNoteId(null);
                            }
                            if (e.key === "Escape") setEditingNoteId(null);
                          }}
                          autoFocus
                          placeholder={t.admin.leadNotePlaceholder}
                          className="flex-1 h-8 px-3 rounded-full bg-[var(--bg-control)] border border-[var(--accent-primary)] text-[12px] text-[var(--text-primary)] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateLeadNote(lead.id, noteDraft, actor);
                            setEditingNoteId(null);
                          }}
                          className="h-8 px-3 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[11.5px] font-semibold cursor-pointer shrink-0"
                        >
                          {t.admin.saveNote}
                        </button>
                      </div>
                    ) : lead.managerNote ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(lead.id);
                          setNoteDraft(lead.managerNote ?? "");
                        }}
                        className="mt-2 inline-flex items-start gap-1.5 text-left rounded-[10px] bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] px-2.5 py-1.5 text-[12px] text-[var(--text-primary)] cursor-pointer transition-colors"
                      >
                        <MessageSquare strokeWidth={1.6} className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0 mt-0.5" />
                        <span>{lead.managerNote}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(lead.id);
                          setNoteDraft("");
                        }}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
                      >
                        <MessageSquare strokeWidth={1.6} className="w-3 h-3" />
                        <span>{t.admin.leadNotePlaceholder}</span>
                      </button>
                    )}

                    {/* Attached seller photos */}
                    {lead.photos && lead.photos.length > 0 && (
                      <div className="mt-2.5 flex items-center gap-2">
                        {lead.photos.map((src, idx) => (
                          <img
                            key={idx}
                            src={src}
                            alt={`Lead photo ${idx + 1}`}
                            className="w-20 aspect-[16/10] rounded-[9px] object-cover border border-[var(--border-hairline)]"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Client Contact Pill */}
                  <div className="sm:text-right shrink-0 space-y-1">
                    <div className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {lead.name}
                    </div>
                    <div className="flex sm:justify-end items-center gap-1.5">
                      <span className="font-mono-tabular text-[13px] text-[var(--text-secondary)]">
                        {lead.phone}
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyPhone(lead.phone)}
                        aria-label={t.detail.copyPhone}
                        className="w-6 h-6 rounded-full hover:bg-[var(--bg-control)] inline-flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <Copy strokeWidth={1.7} className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-[11px] text-[var(--text-tertiary)]">
                      {lead.contactMethod === "whatsapp"
                        ? t.request.contactWhatsapp
                        : t.request.contactCall}
                    </div>
                  </div>
                </div>

                {/* Footer: Status switcher + Quick Actions */}
                <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                  <div className="grid grid-cols-4 gap-0.5 p-1 rounded-full bg-[var(--bg-control)] w-full lg:w-auto">
                    {LEAD_STATUS_OPTIONS.map((st) => {
                      const active = lead.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateLeadStatus(lead.id, st, actor)}
                          className={`relative z-10 h-7.5 px-2 sm:px-3 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                            active
                              ? LEAD_STATUS_STYLE[st].split(" ").slice(0, 2).join(" ")
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={`lead-status-${lead.id}`}
                              transition={PILL_SPRING}
                              className={`absolute inset-0 -z-10 rounded-full border ${LEAD_STATUS_STYLE[st]}`}
                            />
                          )}
                          {t.admin.leadStatuses[st]}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {lead.status === "published" && lead.publishedCarId && (
                      <Link
                        href={getCarHref(lead.publishedCarId)}
                        className="h-8 px-3 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-[12px] font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <span>{t.admin.openPublishedLot}</span>
                        <ExternalLink strokeWidth={1.7} className="w-3 h-3" />
                      </Link>
                    )}

                    {lead.type === "sell" && lead.status !== "published" && (
                      <motion.button
                        type="button"
                        whileTap={TAP_SCALE}
                        onClick={() => onPublishLead(lead)}
                        className="h-8 px-3 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{t.admin.publishToCatalog}</span>
                        <ArrowRight strokeWidth={1.8} className="w-3.5 h-3.5" />
                      </motion.button>
                    )}

                    <a
                      href={`https://wa.me/${waDigits}?text=${waMsg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-full bg-[#25D366]/14 text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366] hover:text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`tel:+${waDigits}`}
                      aria-label={t.detail.call}
                      className="w-8 h-8 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] inline-flex items-center justify-center text-[var(--text-primary)]"
                    >
                      <Phone strokeWidth={1.6} className="w-3.5 h-3.5" />
                    </a>

                    {confirmDeleteId === lead.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          deleteLead(lead.id, actor);
                          setConfirmDeleteId(null);
                        }}
                        className="h-8 px-2.5 rounded-full bg-red-500 text-white text-[11.5px] font-semibold cursor-pointer"
                      >
                        {t.admin.confirmDelete}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(lead.id)}
                        aria-label={t.admin.deleteCar}
                        className="w-8 h-8 rounded-full hover:bg-red-500/12 text-[var(--text-tertiary)] hover:text-red-500 inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Trash2 strokeWidth={1.6} className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
