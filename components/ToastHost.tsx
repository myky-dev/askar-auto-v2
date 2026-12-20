"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check } from "lucide-react";
import { useApp } from "./AppProvider";
import { APPLE_SPRING } from "@/lib/motion";

export function ToastHost() {
  const { toast } = useApp();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] pointer-events-none px-4 w-full max-w-[440px] flex justify-center"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={APPLE_SPRING}
            className="liquid-glass-scrolled rounded-full px-4 py-2.5 flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]"
          >
            {toast.tone === "success" ? (
              <span className="w-5 h-5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] flex items-center justify-center shrink-0">
                <Check strokeWidth={2.4} className="w-3 h-3" />
              </span>
            ) : toast.tone === "warning" ? (
              <AlertCircle strokeWidth={1.9} className="w-4 h-4 text-[var(--text-primary)] shrink-0" />
            ) : null}
            <span className="whitespace-nowrap">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
