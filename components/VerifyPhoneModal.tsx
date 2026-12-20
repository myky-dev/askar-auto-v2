"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, CheckCircle2, Copy, MapPin, ShieldCheck, X } from "lucide-react";
import { useApp } from "./AppProvider";
import { VerifiedBadge, WhatsAppIcon } from "./BrandIcons";
import {
  DEMO_FAKE_PHONE,
  DEMO_OFFICIAL_PHONE,
  verifyOfficialPhone,
  type Manager,
} from "@/data/managers";
import { APPLE_SPRING, TAP_SCALE } from "@/lib/motion";
import { assetUrl } from "@/lib/assets";

export function VerifyPhoneModal() {
  const {
    isVerifyModalOpen,
    closeVerifyModal,
    verifyPrefill,
    managers,
    lang,
    t,
    showToast,
  } = useApp();
  const [phone, setPhone] = useState("");
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<Manager | null>(null);

  const demoOfficial = managers[0]?.phone ?? DEMO_OFFICIAL_PHONE;

  useEffect(() => {
    if (isVerifyModalOpen) {
      if (verifyPrefill) {
        setPhone(verifyPrefill);
        setResult(verifyOfficialPhone(verifyPrefill, managers));
        setChecked(true);
      } else {
        setPhone("");
        setResult(null);
        setChecked(false);
      }
    }
  }, [isVerifyModalOpen, verifyPrefill, managers]);

  useEffect(() => {
    if (!isVerifyModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeVerifyModal();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isVerifyModalOpen, closeVerifyModal]);

  const runCheck = (raw: string) => {
    setPhone(raw);
    const digits = raw.replace(/\D/g, "");
    if (digits.length < 6) {
      setChecked(false);
      setResult(null);
      return;
    }
    setResult(verifyOfficialPhone(raw, managers));
    setChecked(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCheck(phone);
  };

  return (
    <AnimatePresence>
      {isVerifyModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-phone-title"
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeVerifyModal}
            className="absolute inset-0 bg-black/35 dark:bg-black/60 backdrop-blur-sm"
          />

          {/* Glass Dialog */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={APPLE_SPRING}
            className="relative w-full max-w-[460px] rounded-[28px] liquid-glass p-5 sm:p-6 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-card-hover)] text-[var(--text-primary)] flex items-center justify-center shrink-0">
                  <ShieldCheck strokeWidth={1.65} className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="verify-phone-title"
                    className="font-display font-bold text-[18px] leading-tight text-[var(--text-primary)]"
                  >
                    {t.verifyModal.title}
                  </h2>
                  <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5 leading-snug">
                    {t.verifyModal.subtitle}
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                onClick={closeVerifyModal}
                aria-label="Close"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)] shrink-0 cursor-pointer"
              >
                <X strokeWidth={1.7} className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Phone Input Form */}
            <form onSubmit={handleSubmit} className="mt-5 flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (checked) {
                      setChecked(false);
                      setResult(null);
                    }
                  }}
                  placeholder={t.verifyModal.placeholder}
                  className="w-full h-12 px-4 pr-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[15px] font-mono-tabular font-medium text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)] transition-colors"
                />
                {phone && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhone("");
                      setChecked(false);
                      setResult(null);
                    }}
                    aria-label="Clear phone"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-control)] cursor-pointer"
                  >
                    <X strokeWidth={1.8} className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <motion.button
                type="submit"
                whileTap={TAP_SCALE}
                className="h-12 px-5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13.5px] font-semibold whitespace-nowrap cursor-pointer hover:opacity-90 transition-opacity"
              >
                {t.verifyModal.checkBtn}
              </motion.button>
            </form>

            {/* 1-Tap Demo Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => runCheck(demoOfficial)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[12px] font-medium cursor-pointer transition-colors"
              >
                <Check strokeWidth={2.1} className="w-3 h-3 opacity-75 shrink-0" />
                {t.verifyModal.demoOfficial}
              </button>
              <button
                type="button"
                onClick={() => runCheck(DEMO_FAKE_PHONE)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[12px] font-medium cursor-pointer transition-colors"
              >
                <AlertTriangle strokeWidth={1.9} className="w-3 h-3 opacity-75 shrink-0" />
                {t.verifyModal.demoFake}
              </button>
            </div>

            {/* Result Area */}
            <div className="mt-5">
              <AnimatePresence mode="wait">
                {!checked ? (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-[18px] bg-[var(--bg-control)] border border-[var(--border-hairline)] px-4 py-3.5"
                  >
                    <p className="text-[12.5px] text-[var(--text-secondary)]">
                      {t.verifyModal.idleHint}
                    </p>
                    <div className="mt-2.5 space-y-1.5">
                      {managers.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => runCheck(m.phone)}
                          className="w-full flex items-center justify-between text-[12.5px] py-1 px-2 rounded-lg hover:bg-[var(--bg-card)]/70 transition-colors cursor-pointer"
                        >
                          <span className="text-[var(--text-primary)] font-medium">
                            {m.branch === "bishkek" ? t.locations.bishkek : t.locations.osh}
                            {" · "}
                            {lang === "kg" ? m.nameKg : m.name}
                          </span>
                          <span className="font-mono-tabular text-[var(--text-secondary)]">
                            {m.phone}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key={`ok-${result.id}`}
                    initial={{ opacity: 0, scale: 0.96, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -8 }}
                    transition={APPLE_SPRING}
                    className="rounded-[18px] bg-[#10B981]/[0.06] border border-[#10B981]/22 p-3.5"
                  >
                    <div className="flex items-center gap-2 text-[#059669] dark:text-[#34D399] font-semibold text-[13px]">
                      <CheckCircle2 strokeWidth={2} className="w-4 h-4 shrink-0" />
                      {t.verifyModal.verifiedBadge}
                    </div>
                    <p className="text-[12px] text-[var(--text-secondary)] mt-1">
                      {t.verifyModal.verifiedDesc}
                    </p>
                    <div className="mt-3 flex items-center gap-3 p-2.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)]">
                      <img
                        src={assetUrl(result.avatar)}
                        alt={result.name}
                        className="w-11 h-11 rounded-full object-cover object-top shrink-0 border border-[var(--border-hairline)]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-bold text-[14px] text-[var(--text-primary)] truncate">
                            {lang === "kg" ? result.nameKg : result.name}
                          </span>
                          <VerifiedBadge className="w-3.5 h-3.5 shrink-0" />
                        </div>
                        <div className="text-[11.5px] text-[var(--text-secondary)] truncate">
                          {lang === "kg" ? result.roleKg : result.role}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)] mt-0.5 font-mono-tabular">
                          <MapPin strokeWidth={1.6} className="w-3 h-3" />
                          <span>
                            {result.branch === "bishkek"
                              ? t.locations.bishkek
                              : t.locations.osh}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(result.phone);
                          } catch {
                            const ta = document.createElement("textarea");
                            ta.value = result.phone;
                            document.body.appendChild(ta);
                            ta.select();
                            document.execCommand("copy");
                            document.body.removeChild(ta);
                          }
                          showToast(t.detail.phoneCopied, "success");
                        }}
                        aria-label={t.detail.copyPhone}
                        title={t.detail.copyPhone}
                        className="w-9 h-9 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[var(--text-primary)] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      >
                        <Copy strokeWidth={1.7} className="w-4 h-4" />
                      </button>
                      <a
                        href={`https://wa.me/${result.whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="WhatsApp"
                        className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 hover:brightness-95 transition"
                      >
                        <WhatsAppIcon className="w-4.5 h-4.5" />
                      </a>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="fake"
                    initial={{ opacity: 0, scale: 0.96, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -8 }}
                    transition={APPLE_SPRING}
                    className="rounded-[18px] bg-red-500/[0.06] border border-red-500/22 p-3.5"
                  >
                    <div className="flex items-start gap-2.5 text-red-600 dark:text-red-400">
                      <AlertTriangle strokeWidth={2} className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-display font-bold text-[14.5px] leading-snug">
                          {t.verifyModal.fakeBadge}
                        </p>
                        <p className="text-[12.5px] text-[var(--text-primary)]/80 mt-1">
                          {t.verifyModal.fakeDesc}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3.5 pt-3 border-t border-red-500/20">
                      <p className="text-[11.5px] font-medium text-[var(--text-secondary)] mb-1.5">
                        {t.verifyModal.officialListTitle}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {managers.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => runCheck(m.phone)}
                            className="px-2.5 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[11.5px] font-mono-tabular text-[var(--text-primary)] cursor-pointer hover:border-[var(--accent-primary)] transition-colors"
                          >
                            {m.phone}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
