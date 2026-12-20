"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Lock } from "lucide-react";
import { APPLE_SPRING, TAP_SCALE } from "@/lib/motion";
import {
  authenticateAdmin,
  checkLoginLockout,
  recordFailedLogin,
  resetLoginFailures,
  saveAdminSession,
  type AdminSession,
} from "@/lib/security";
import { useApp } from "../AppProvider";
import { VerifiedBadge } from "../BrandIcons";

export function AdminLoginGate({
  onAuthenticated,
}: {
  onAuthenticated: (session: AdminSession) => void;
}) {
  const { t } = useApp();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const performLogin = async (u: string, p: string) => {
    setError("");
    const lock = checkLoginLockout();
    if (lock.locked) {
      setError(t.admin.loginLocked(lock.remainingSec));
      return;
    }
    setLoading(true);
    try {
      const session = await authenticateAdmin(u, p);
      if (!session) {
        const fail = recordFailedLogin();
        setError(
          fail.locked
            ? t.admin.loginLocked(fail.remainingSec)
            : t.admin.loginError
        );
        return;
      }
      resetLoginFailures();
      saveAdminSession(session);
      onAuthenticated(session);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLogin(username, password);
  };

  return (
    <div className="min-h-[76dvh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={APPLE_SPRING}
        className="w-full max-w-[420px] rounded-[28px] liquid-glass-popover p-6 sm:p-7"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-5 transition-colors"
        >
          <ArrowLeft strokeWidth={1.6} className="w-3.5 h-3.5" />
          <span>{t.admin.backToCatalog}</span>
        </Link>

        <div className="flex items-center gap-2 mb-1">
          <span className="font-display font-bold text-[19px] tracking-[-0.03em] text-[var(--text-primary)]">
            {t.brandName}
          </span>
          <VerifiedBadge className="w-4 h-4" />
        </div>
        <h1 className="font-display font-bold text-[22px] tracking-[-0.03em] text-[var(--text-primary)]">
          {t.admin.loginTitle}
        </h1>
        <p className="text-[13px] text-[var(--text-secondary)] mt-1 leading-relaxed">
          {t.admin.loginSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div>
            <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
              {t.admin.loginUser}
            </label>
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="askar"
              className="w-full h-11 px-4 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[14px] text-[var(--text-primary)] outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-medium text-[var(--text-secondary)] mb-1">
              {t.admin.loginPass}
            </label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-4 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-[var(--accent-primary)] text-[14px] text-[var(--text-primary)] outline-none transition-colors"
            />
          </div>

          {error && (
            <p className="text-[12.5px] font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <motion.button
            type="submit"
            disabled={loading}
            whileTap={TAP_SCALE}
            className="w-full h-11 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 transition-opacity mt-1"
          >
            <Lock strokeWidth={1.7} className="w-3.5 h-3.5" />
            <span>{loading ? "..." : t.admin.loginBtn}</span>
          </motion.button>
        </form>

        <div className="mt-5 pt-4 border-t border-[var(--border-hairline)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)] mb-2">
            {t.admin.quickDemoLabel}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void performLogin("askar", "askar2026")}
              className="h-9 px-3 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors whitespace-nowrap"
            >
              {t.admin.demoOwner}
            </button>
            <button
              type="button"
              onClick={() => void performLogin("osh", "osh2026")}
              className="h-9 px-3 rounded-full bg-[var(--bg-control)] hover:bg-[var(--bg-control-hover)] text-[12px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors whitespace-nowrap"
            >
              {t.admin.demoOsh}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
