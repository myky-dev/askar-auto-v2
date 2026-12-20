"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { assetUrl } from "@/lib/assets";

type CarImageScrubberProps = {
  images: string[];
  alt: string;
  sold?: boolean;
  priority?: boolean;
};

export function CarImageScrubber({
  images,
  alt,
  sold = false,
  priority = false,
}: CarImageScrubberProps) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const count = images.length;
  const safeIndex = Math.min(index, Math.max(0, count - 1));
  const currentSrc = images[safeIndex];
  const isLocalFront =
    typeof currentSrc === "string" &&
    /^\/images\/cars\/[^/]+\/front\.webp$/.test(currentSrc);
  const resolvedSrc = assetUrl(currentSrc);
  const resolvedCardThumb = isLocalFront
    ? assetUrl(currentSrc.replace(/\/front\.webp$/, "/card.webp"))
    : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (count <= 1 || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const nextIdx = Math.min(count - 1, Math.max(0, Math.floor(relX * count)));
    if (nextIdx !== index) setIndex(nextIdx);
  };

  const handleMouseLeave = () => {
    setIndex(0);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    touchStartX.current = t.clientX;
    touchStartY.current = t.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null || count <= 1) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX.current;
    const dy = t.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      e.preventDefault();
      e.stopPropagation();
      if (dx < 0) {
        setIndex((prev) => (prev + 1) % count);
      } else {
        setIndex((prev) => (prev - 1 + count) % count);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-full select-none overflow-hidden bg-[var(--bg-subtle)]"
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={currentSrc}
          src={resolvedCardThumb ?? resolvedSrc}
          width={resolvedCardThumb ? 760 : 1280}
          height={resolvedCardThumb ? 475 : 800}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          draggable={false}
          initial={{ opacity: 0.45 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-[filter,transform] duration-500 ${
            sold ? "saturate-[0.3] opacity-80" : "group-hover:scale-[1.018]"
          }`}
        />
      </AnimatePresence>

      {/* Subtle bottom vignette strictly for scrubber legibility */}
      {count > 1 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/28 to-transparent pointer-events-none"
        />
      )}

      {/* Frosted glass segment indicator */}
      {count > 1 && (
        <div className="absolute bottom-2.5 inset-x-3.5 flex items-center gap-1.5 pointer-events-none z-10">
          {images.map((src, idx) => {
            const active = idx === safeIndex;
            return (
              <span
                key={src}
                className={`h-[3px] flex-1 rounded-full transition-all duration-200 ${
                  active
                    ? "bg-white/95"
                    : "bg-white/38 backdrop-blur-sm"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
