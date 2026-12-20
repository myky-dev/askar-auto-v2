"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Loader2, Share2, X } from "lucide-react";
import { getManagerById } from "@/data/managers";
import { APPLE_SPRING, PILL_SPRING, TAP_SCALE } from "@/lib/motion";
import {
  downloadStoryPng,
  renderCarStoryCard,
  type StoryCardTheme,
} from "@/lib/storyCard";
import { useApp } from "./AppProvider";

export function StoryCardModal() {
  const {
    storyCar,
    closeStoryModal,
    managers,
    exchangeRate,
    lang,
    theme: appTheme,
    t,
    showToast,
  } = useApp();

  const [posterTheme, setPosterTheme] = useState<StoryCardTheme>("light");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (storyCar) {
      setPosterTheme(appTheme);
    }
  }, [storyCar, appTheme]);

  useEffect(() => {
    if (!storyCar) return;
    let cancelled = false;
    setLoading(true);
    const manager = getManagerById(storyCar.managerId, managers);

    renderCarStoryCard({
      car: storyCar,
      manager,
      lang,
      exchangeRate,
      theme: posterTheme,
    })
      .then(({ dataUrl, blob }) => {
        if (cancelled) return;
        setPreviewUrl(dataUrl);
        setPngBlob(blob);
      })
      .catch(() => {
        if (cancelled) return;
        setPreviewUrl(null);
        setPngBlob(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [storyCar, posterTheme, managers, exchangeRate, lang]);

  useEffect(() => {
    if (!storyCar) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeStoryModal();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [storyCar, closeStoryModal]);

  const filename = storyCar
    ? `askar-auto-${storyCar.id}-${posterTheme}.png`
    : "askar-auto-story.png";

  const handleDownload = () => {
    if (!pngBlob) return;
    downloadStoryPng(pngBlob, filename);
    showToast(t.story.downloaded, "success");
  };

  const handleShare = async () => {
    if (!storyCar || !pngBlob) return;
    const file = new File([pngBlob], filename, { type: "image/png" });
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `${storyCar.brand} ${storyCar.model} — Askar Auto`,
        });
        return;
      } catch {
        // user cancelled or share unavailable; fall through to copy URL
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // ignore
    }
    showToast(t.detail.shareCopied, "success");
  };

  return (
    <AnimatePresence>
      {storyCar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={t.story.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeStoryModal}
            className="absolute inset-0 bg-black/45 dark:bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={APPLE_SPRING}
            className="relative z-10 w-full max-w-[430px] max-h-[92dvh] rounded-[28px] liquid-glass-popover flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-3.5 flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] shrink-0">
              <div className="min-w-0">
                <h2 className="font-display font-bold text-[17px] text-[var(--text-primary)] truncate">
                  {t.story.title}
                </h2>
                <p className="text-[12px] text-[var(--text-secondary)] truncate">
                  {storyCar.brand} {storyCar.model} · {storyCar.lot}
                </p>
              </div>
              <button
                type="button"
                onClick={closeStoryModal}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X strokeWidth={1.8} className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-3.5 flex flex-col items-center gap-3 overflow-y-auto">
              {/* Theme Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-full bg-[var(--bg-control)] w-full max-w-[240px]">
                {(["light", "dark"] as const).map((mode) => {
                  const active = posterTheme === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPosterTheme(mode)}
                      className={`relative z-10 h-8 rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                        active
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="story-theme-pill"
                          transition={PILL_SPRING}
                          className="absolute inset-0 -z-10 rounded-full liquid-glass-pill"
                        />
                      )}
                      {mode === "light" ? t.story.lightStyle : t.story.darkStyle}
                    </button>
                  );
                })}
              </div>

              {/* Live 9:16 Poster Preview */}
              <div className="relative h-[46dvh] min-h-[300px] max-h-[500px] aspect-[9/16] rounded-[20px] overflow-hidden border border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-center">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt={`${storyCar.brand} ${storyCar.model} Story`}
                    className={`w-full h-full object-contain transition-opacity duration-200 ${
                      loading ? "opacity-45" : "opacity-100"
                    }`}
                  />
                )}
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="liquid-glass-badge px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[12px] font-medium">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{t.story.generating}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-5 pt-2.5 pb-4 border-t border-[var(--border-hairline)] flex items-center gap-2 shrink-0">
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                disabled={!pngBlob || loading}
                onClick={handleDownload}
                className="flex-1 h-11 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download strokeWidth={1.8} className="w-4 h-4" />
                <span>{t.story.downloadPng}</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={TAP_SCALE}
                disabled={!pngBlob || loading}
                onClick={() => void handleShare()}
                aria-label={t.story.shareNative}
                title={t.story.shareNative}
                className="h-11 px-4 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Share2 strokeWidth={1.7} className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
