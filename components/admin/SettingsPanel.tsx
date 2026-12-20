"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, FileSpreadsheet, Lock, RotateCcw, ShieldCheck, Upload } from "lucide-react";
import { formatLeadTime } from "@/data/leads";
import { downloadCsvFile, exportCarsCsv, exportLeadsCsv } from "@/lib/csvExport";
import { formatKgs } from "@/lib/currency";
import { useApp } from "../AppProvider";

export function SettingsPanel({
  actor,
  isOwner = true,
}: {
  actor: string;
  isOwner?: boolean;
}) {
  const {
    cars,
    leads,
    exchangeRate,
    setExchangeRate,
    exportBackupJson,
    importBackupJson,
    resetDemoData,
    auditLogs,
    lang,
    t,
    showToast,
  } = useApp();

  const [rateDraft, setRateDraft] = useState(String(exchangeRate));
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRateDraft(String(exchangeRate));
  }, [exchangeRate]);

  const handleSaveRate = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(rateDraft.replace(",", "."));
    if (Number.isFinite(num) && num >= 40 && num <= 200) {
      setExchangeRate(num, actor);
    }
  };

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `askar-auto-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    importBackupJson(text);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleExportCarsCsv = () => {
    const csv = exportCarsCsv(cars);
    downloadCsvFile(csv, `askar-auto-cars-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast(t.admin.csvExported, "success");
  };

  const handleExportLeadsCsv = () => {
    const csv = exportLeadsCsv(leads);
    downloadCsvFile(csv, `askar-auto-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast(t.admin.csvExported, "success");
  };

  const previewRate = Number(rateDraft.replace(",", ".")) || exchangeRate;

  return (
    <div className="space-y-4">
      {!isOwner && (
        <div className="showroom-card rounded-[16px] px-4 py-2.5 flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)]">
          <Lock strokeWidth={1.65} className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          <span>{t.admin.ownerOnlyNotice}</span>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Exchange Rate */}
        <form
          onSubmit={handleSaveRate}
          className="showroom-card rounded-[22px] p-5 space-y-3"
        >
          <h3 className="font-display font-bold text-[16px] text-[var(--text-primary)]">
            {t.admin.settingsRateTitle}
          </h3>
          <p className="text-[12.5px] text-[var(--text-secondary)]">
            {t.admin.settingsRateDesc}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="number"
              step="0.1"
              disabled={!isOwner}
              value={rateDraft}
              onChange={(e) => setRateDraft(e.target.value)}
              className="w-32 h-10 px-3.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] font-mono-tabular font-semibold text-[14.5px] outline-none disabled:opacity-60"
            />
            {isOwner && (
              <button
                type="submit"
                className="h-10 px-4 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12.5px] font-semibold cursor-pointer"
              >
                {t.admin.saveRate}
              </button>
            )}
          </div>
          <div className="text-[12px] font-mono-tabular text-[var(--text-tertiary)]">
            $25 000 ≈ {formatKgs(25000, lang, previewRate)}
          </div>
        </form>

        {/* Backup, CSV Export & Reset */}
        <div className="showroom-card rounded-[22px] p-5 space-y-3">
          <h3 className="font-display font-bold text-[16px] text-[var(--text-primary)]">
            {t.admin.backupTitle}
          </h3>
          <p className="text-[12.5px] text-[var(--text-secondary)]">
            {t.admin.backupDesc}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleExportCarsCsv}
              className="h-9 px-3.5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet strokeWidth={1.6} className="w-3.5 h-3.5 text-[#10B981]" />
              <span>{t.admin.exportCarsCsv}</span>
            </button>
            <button
              type="button"
              onClick={handleExportLeadsCsv}
              className="h-9 px-3.5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet strokeWidth={1.6} className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{t.admin.exportLeadsCsv}</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="h-9 px-3.5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download strokeWidth={1.6} className="w-3.5 h-3.5" />
              <span>{t.admin.exportJson}</span>
            </button>
            {isOwner && (
              <>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="h-9 px-3.5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload strokeWidth={1.6} className="w-3.5 h-3.5" />
                  <span>{t.admin.importJson}</span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => void handleImportFile(e.target.files?.[0])}
                />
                {confirmReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setConfirmReset(false);
                    }}
                    className="h-9 px-3.5 rounded-full bg-red-500 text-white text-[12.5px] font-semibold cursor-pointer"
                  >
                    {t.admin.resetConfirm}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="h-9 px-3.5 rounded-full border border-[var(--border-hairline)] text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-red-500 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw strokeWidth={1.6} className="w-3.5 h-3.5" />
                    <span>{t.admin.resetDemo}</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="showroom-card rounded-[22px] p-5">
        <h3 className="font-display font-bold text-[16px] text-[var(--text-primary)] mb-3">
          {t.admin.auditTitle}
        </h3>
        <div className="divide-y divide-[var(--border-hairline)] text-[12.5px]">
          {auditLogs.slice(0, 10).map((entry) => (
            <div
              key={entry.id}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
            >
              <div className="min-w-0">
                <span className="font-semibold text-[var(--text-primary)]">
                  {entry.actor}
                </span>{" "}
                <span className="text-[var(--text-secondary)]">{entry.action}</span>{" "}
                <span className="font-mono-tabular text-[var(--text-primary)]">
                  {entry.target}
                </span>
              </div>
              <span className="font-mono-tabular text-[11px] text-[var(--text-tertiary)] shrink-0">
                {formatLeadTime(entry.timestamp, lang)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Production Security Checklist */}
      <div className="showroom-card rounded-[22px] p-5">
        <div className="flex items-center gap-2 mb-2.5">
          <ShieldCheck strokeWidth={1.7} className="w-4 h-4 text-[#2563EB]" />
          <h3 className="font-display font-bold text-[15.5px] text-[var(--text-primary)]">
            Готовность к продакшн-запуску (десятки тысяч посетителей)
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
          <div>
            • Отдельный поддомен{" "}
            <span className="font-mono-tabular text-[var(--text-primary)]">admin.askarauto.kg</span>{" "}
            за Cloudflare Access / IP-листом
          </div>
          <div>
            • SQL-схема с Row Level Security готова в{" "}
            <span className="font-mono-tabular text-[var(--text-primary)]">supabase/schema.sql</span>
          </div>
          <div>
            • Мгновенные уведомления о заявках{" "}
            <span className="font-mono-tabular text-[var(--text-primary)]">#REQ</span> в Telegram-группу менеджеров
          </div>
          <div>• Cloudflare Turnstile + rate-limit на API против спам-ботов</div>
          <div>• Фото в Cloudflare R2 / Supabase Storage с авто-очисткой EXIF</div>
          <div>• Серверный аудит, 2FA (TOTP) и раздельные роли (Owner / Manager)</div>
        </div>
      </div>
    </div>
  );
}
