"use client";

import React from "react";
import { motion } from "framer-motion";
import { Heart, LayoutGrid, Plus, ShieldCheck } from "lucide-react";
import { useApp } from "./AppProvider";
import { TAP_SCALE } from "@/lib/motion";

export function MobileCatalogDock() {
  const {
    t,
    favorites,
    favoritesOnly,
    setFavoritesOnly,
    openVerifyModal,
    openRequestModal,
  } = useApp();

  const items = [
    {
      id: "catalog",
      label: t.dock.catalog,
      icon: LayoutGrid,
      active: !favoritesOnly,
      onClick: () => {
        setFavoritesOnly(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
    },
    {
      id: "request",
      label: t.dock.request,
      icon: Plus,
      active: false,
      onClick: () => openRequestModal("sell"),
    },
    {
      id: "favorites",
      label: t.dock.favorites,
      icon: Heart,
      active: favoritesOnly,
      badge: favorites.length > 0 ? favorites.length : undefined,
      onClick: () => setFavoritesOnly(!favoritesOnly),
    },
    {
      id: "verify",
      label: t.dock.verify,
      icon: ShieldCheck,
      active: false,
      onClick: () => openVerifyModal(""),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-3.5 inset-x-3 z-40 md:hidden flex justify-center pointer-events-none print:hidden"
    >
      <div className="pointer-events-auto liquid-glass-scrolled rounded-full px-1.5 py-1.5 flex items-center gap-0.5 w-full max-w-[366px] justify-between">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={TAP_SCALE}
              onClick={item.onClick}
              className={`relative flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-full transition-colors cursor-pointer ${
                item.active
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                  : "text-[var(--text-primary)]/80 hover:text-[var(--text-primary)]"
              }`}
            >
              <div className="relative">
                <Icon
                  strokeWidth={item.active ? 1.85 : item.id === "request" ? 2 : 1.6}
                  className="w-[18px] h-[18px]"
                  fill={item.id === "favorites" && item.active ? "currentColor" : "none"}
                />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[9px] font-mono-tabular font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium mt-0.5 leading-none whitespace-nowrap">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
