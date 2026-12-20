"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "./AppProvider";
import { VerifiedBadge } from "./BrandIcons";

export function Footer() {
  const { t, managers } = useApp();

  const bishkek = managers.find((m) => m.branch === "bishkek");
  const osh = managers.find((m) => m.branch === "osh");
  const lines = [
    bishkek ? `${t.locations.bishkek}: ${bishkek.phone}` : null,
    osh ? `${t.locations.osh}: ${osh.phone}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <footer className="mt-14 border-t border-[var(--border-hairline)] pb-24 md:pb-8 print:hidden">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-5 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12.5px] text-[var(--text-secondary)]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-display font-bold text-[var(--text-primary)]">
            {t.footer.rights}
            <VerifiedBadge className="w-3.5 h-3.5" />
          </span>
          {lines && (
            <>
              <span className="hidden sm:inline opacity-40">•</span>
              <span className="font-mono-tabular text-[12px]">{lines}</span>
            </>
          )}
        </div>
        <Link
          href="/admin"
          className="text-[12px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors underline underline-offset-4 decoration-transparent hover:decoration-current"
        >
          {t.footer.adminLink}
        </Link>
      </div>
    </footer>
  );
}
