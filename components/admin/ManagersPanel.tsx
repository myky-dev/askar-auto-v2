"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import { MANAGER_AVATAR_PRESETS, type Manager } from "@/data/managers";
import { assetUrl } from "@/lib/assets";
import { TAP_SCALE } from "@/lib/motion";
import { useApp } from "../AppProvider";
import { VerifiedBadge } from "../BrandIcons";

export function ManagersPanel({
  actor,
  isOwner = true,
}: {
  actor: string;
  isOwner?: boolean;
}) {
  const { managers, addManager, updateManager, deleteManager, lang, t } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Менеджер по продажам");
  const [branch, setBranch] = useState<"bishkek" | "osh">("bishkek");
  const [phone, setPhone] = useState("+996 ");
  const [avatar, setAvatar] = useState<string>(MANAGER_AVATAR_PRESETS[0]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setName("");
    setRole("Менеджер по продажам");
    setBranch("bishkek");
    setPhone("+996 ");
    setAvatar(MANAGER_AVATAR_PRESETS[0]);
    setFormOpen(true);
  };

  const openEdit = (m: Manager) => {
    setEditingId(m.id);
    setName(m.name);
    setRole(m.role);
    setBranch(m.branch);
    setPhone(m.phone);
    setAvatar(m.avatar);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, "").length < 9) return;
    if (editingId) {
      updateManager(
        editingId,
        {
          name: name.trim(),
          nameKg: name.trim(),
          role: role.trim(),
          roleKg: role.trim(),
          branch,
          phone: phone.trim(),
          avatar,
        },
        actor
      );
    } else {
      addManager(
        {
          name: name.trim(),
          nameKg: name.trim(),
          role: role.trim(),
          roleKg: role.trim(),
          branch,
          phone: phone.trim(),
          avatar,
        },
        actor
      );
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-[var(--text-secondary)]">
          {t.admin.managersTitle} — {t.admin.managersDesc}
        </p>
        {isOwner && (
          <motion.button
            type="button"
            whileTap={TAP_SCALE}
            onClick={openAdd}
            className="h-9 px-3.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus strokeWidth={1.9} className="w-4 h-4" />
            <span>{t.admin.addManager}</span>
          </motion.button>
        )}
      </div>

      {!isOwner && (
        <div className="showroom-card rounded-[16px] px-4 py-2.5 flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)]">
          <Lock strokeWidth={1.65} className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          <span>{t.admin.ownerOnlyNotice}</span>
        </div>
      )}

      {isOwner && formOpen && (
        <form
          onSubmit={handleSubmit}
          className="showroom-card rounded-[22px] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-[16px] text-[var(--text-primary)]">
              {editingId ? t.admin.editCar : t.admin.addManager}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="w-7 h-7 rounded-full bg-[var(--bg-control)] inline-flex items-center justify-center cursor-pointer"
            >
              <X strokeWidth={1.8} className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.admin.managerNamePlaceholder}
              className="h-10 px-3.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] outline-none"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+996 555 000 000"
              className="h-10 px-3.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] font-mono-tabular text-[13.5px] outline-none"
            />
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder={t.admin.managerRolePlaceholder}
              className="h-10 px-3.5 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[13.5px] outline-none"
            />
            <div className="flex items-center gap-1.5">
              {(["bishkek", "osh"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBranch(b)}
                  className={`flex-1 h-10 rounded-full text-[12.5px] font-medium cursor-pointer transition-colors ${
                    branch === b
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                      : "bg-[var(--bg-control)] text-[var(--text-primary)]"
                  }`}
                >
                  {t.locations[b]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {MANAGER_AVATAR_PRESETS.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setAvatar(src)}
                className={`w-10 h-10 rounded-full overflow-hidden border-2 cursor-pointer transition ${
                  avatar === src ? "border-[var(--accent-primary)] scale-105" : "border-transparent opacity-65"
                }`}
              >
                <img src={assetUrl(src)} alt="Avatar" className="w-full h-full object-cover object-top" />
              </button>
            ))}
            <button
              type="submit"
              className="ml-auto h-9 px-4 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] text-[12.5px] font-semibold cursor-pointer"
            >
              {t.admin.saveManager}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {managers.map((m) => (
          <div
            key={m.id}
            className="showroom-card rounded-[22px] p-4 flex items-center gap-3.5"
          >
            <img
              src={assetUrl(m.avatar)}
              alt={m.name}
              className="w-12 h-12 rounded-full object-cover object-top border border-[var(--border-hairline)] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-[15px] text-[var(--text-primary)] truncate">
                  {lang === "kg" ? m.nameKg : m.name}
                </span>
                <VerifiedBadge className="w-3.5 h-3.5 shrink-0" />
              </div>
              <div className="text-[12px] text-[var(--text-secondary)] truncate">
                {lang === "kg" ? m.roleKg : m.role} · {m.branch === "bishkek" ? t.locations.bishkek : t.locations.osh}
              </div>
              <div className="font-mono-tabular text-[12.5px] font-medium text-[var(--text-primary)] mt-0.5">
                {m.phone}
              </div>
            </div>
            {isOwner && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  aria-label={t.admin.editCar}
                  className="w-8 h-8 rounded-full hover:bg-[var(--bg-control)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
                >
                  <Pencil strokeWidth={1.6} className="w-3.5 h-3.5" />
                </button>
                {managers.length > 1 &&
                  (confirmDeleteId === m.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        deleteManager(m.id, actor);
                        setConfirmDeleteId(null);
                      }}
                      className="h-7 px-2.5 rounded-full bg-red-500 text-white text-[11px] font-semibold cursor-pointer"
                    >
                      OK
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(m.id)}
                      aria-label={t.admin.deleteCar}
                      className="w-8 h-8 rounded-full hover:bg-red-500/12 text-[var(--text-tertiary)] hover:text-red-500 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 strokeWidth={1.6} className="w-3.5 h-3.5" />
                    </button>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
