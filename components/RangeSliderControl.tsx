"use client";

import React, { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { clampInt, normalizeRange, sanitizeDigits } from "@/lib/sanitize";

type RangeModeProps = {
  mode: "range";
  label: string;
  min: number;
  max: number;
  hardMin?: number;
  hardMax?: number;
  step: number;
  valueMin: number;
  valueMax: number;
  onChange: (nextMin: number, nextMax: number) => void;
  prefix?: string;
  suffix?: string;
  fromLabel: string;
  toLabel: string;
  maxDigits?: number;
  isModified?: boolean;
  resetLabel?: string;
  onReset?: () => void;
};

type MaxModeProps = {
  mode: "max";
  label: string;
  min: number;
  max: number;
  hardMax?: number;
  step: number;
  value: number;
  onChange: (nextMax: number) => void;
  prefix?: string;
  suffix?: string;
  toLabel: string;
  anyLabel?: string;
  maxDigits?: number;
  isModified?: boolean;
  resetLabel?: string;
  onReset?: () => void;
};

export type RangeSliderControlProps = RangeModeProps | MaxModeProps;

export function RangeSliderControl(props: RangeSliderControlProps) {
  const { label, min, max, step, prefix = "", suffix = "", isModified, resetLabel, onReset } = props;
  const hardMin = props.mode === "range" ? props.hardMin ?? min : min;
  const hardMax = props.hardMax ?? max;
  const maxDigits = props.maxDigits ?? 7;

  const [minDraft, setMinDraft] = useState(
    props.mode === "range" ? String(props.valueMin) : ""
  );
  const [maxDraft, setMaxDraft] = useState(
    props.mode === "range" ? String(props.valueMax) : String(props.value)
  );

  // Sync external slider / reset changes into inputs
  useEffect(() => {
    if (props.mode === "range") {
      setMinDraft(String(props.valueMin));
      setMaxDraft(String(props.valueMax));
    } else {
      setMaxDraft(String(props.value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    props.mode,
    props.mode === "range" ? props.valueMin : null,
    props.mode === "range" ? props.valueMax : props.value,
  ]);

  const commitRange = (rawMin: string, rawMax: string) => {
    if (props.mode !== "range") return;
    const parsedMin = rawMin === "" ? min : Number(rawMin);
    const parsedMax = rawMax === "" ? max : Number(rawMax);
    const [nextMin, nextMax] = normalizeRange(parsedMin, parsedMax, hardMin, hardMax);
    setMinDraft(String(nextMin));
    setMaxDraft(String(nextMax));
    props.onChange(nextMin, nextMax);
  };

  const commitMax = (rawMax: string) => {
    if (props.mode !== "max") return;
    const parsed = rawMax === "" ? max : Number(rawMax);
    const next = clampInt(parsed, min, hardMax, max);
    setMaxDraft(String(next));
    props.onChange(next);
  };

  const span = Math.max(1, max - min);
  const sliderMinVal =
    props.mode === "range" ? Math.min(max, Math.max(min, props.valueMin)) : min;
  const sliderMaxVal =
    props.mode === "range"
      ? Math.min(max, Math.max(min, props.valueMax))
      : Math.min(max, Math.max(min, props.value));

  const leftPct = props.mode === "range" ? ((sliderMinVal - min) / span) * 100 : 0;
  const rightPct = ((sliderMaxVal - min) / span) * 100;

  return (
    <div className="space-y-2.5">
      {/* Label + Optional Inline Reset */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--text-tertiary)]">
          {label}
        </span>
        {isModified && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            <RotateCcw strokeWidth={1.7} className="w-3 h-3" />
            <span>{resetLabel || "Reset"}</span>
          </button>
        )}
      </div>

      {/* Custom Typed Numeric Inputs (digits only — blocks negative, letters, e, +) */}
      {props.mode === "range" ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="relative flex items-center h-9 px-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)] transition-colors">
            <span className="text-[11px] text-[var(--text-tertiary)] mr-1.5 shrink-0 select-none">
              {props.fromLabel}
            </span>
            {prefix && (
              <span className="font-mono-tabular text-[12.5px] text-[var(--text-tertiary)] mr-0.5 select-none">
                {prefix}
              </span>
            )}
            <input
              type="text"
              inputMode="numeric"
              aria-label={`${label} ${props.fromLabel}`}
              value={minDraft}
              maxLength={maxDigits}
              onChange={(e) => {
                const clean = sanitizeDigits(e.target.value, maxDigits);
                setMinDraft(clean);
              }}
              onBlur={() => commitRange(minDraft, maxDraft)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitRange(minDraft, maxDraft);
                }
              }}
              className="w-full bg-transparent font-mono-tabular text-[13px] font-semibold text-[var(--text-primary)] outline-none min-w-0"
            />
            {suffix && (
              <span className="font-mono-tabular text-[11px] text-[var(--text-tertiary)] ml-1 shrink-0 select-none">
                {suffix}
              </span>
            )}
          </div>

          <div className="relative flex items-center h-9 px-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)] transition-colors">
            <span className="text-[11px] text-[var(--text-tertiary)] mr-1.5 shrink-0 select-none">
              {props.toLabel}
            </span>
            {prefix && (
              <span className="font-mono-tabular text-[12.5px] text-[var(--text-tertiary)] mr-0.5 select-none">
                {prefix}
              </span>
            )}
            <input
              type="text"
              inputMode="numeric"
              aria-label={`${label} ${props.toLabel}`}
              value={maxDraft}
              maxLength={maxDigits}
              onChange={(e) => {
                const clean = sanitizeDigits(e.target.value, maxDigits);
                setMaxDraft(clean);
              }}
              onBlur={() => commitRange(minDraft, maxDraft)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitRange(minDraft, maxDraft);
                }
              }}
              className="w-full bg-transparent font-mono-tabular text-[13px] font-semibold text-[var(--text-primary)] outline-none min-w-0"
            />
            {suffix && (
              <span className="font-mono-tabular text-[11px] text-[var(--text-tertiary)] ml-1 shrink-0 select-none">
                {suffix}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 flex items-center h-9 px-3 rounded-[12px] bg-[var(--bg-card)] border border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)] transition-colors">
            <span className="text-[11px] text-[var(--text-tertiary)] mr-1.5 shrink-0 select-none">
              {props.toLabel}
            </span>
            {prefix && (
              <span className="font-mono-tabular text-[12.5px] text-[var(--text-tertiary)] mr-0.5 select-none">
                {prefix}
              </span>
            )}
            <input
              type="text"
              inputMode="numeric"
              aria-label={`${label} ${props.toLabel}`}
              value={maxDraft}
              maxLength={maxDigits}
              onChange={(e) => {
                const clean = sanitizeDigits(e.target.value, maxDigits);
                setMaxDraft(clean);
              }}
              onBlur={() => commitMax(maxDraft)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitMax(maxDraft);
                }
              }}
              className="w-full bg-transparent font-mono-tabular text-[13px] font-semibold text-[var(--text-primary)] outline-none min-w-0"
            />
            {suffix && (
              <span className="font-mono-tabular text-[11px] text-[var(--text-tertiary)] ml-1 shrink-0 select-none">
                {suffix}
              </span>
            )}
          </div>
          {!isModified && props.anyLabel && (
            <span className="text-[11.5px] text-[var(--text-tertiary)] shrink-0">
              {props.anyLabel}
            </span>
          )}
        </div>
      )}

      {/* Dual or Single Tactile Range Track */}
      <div className="relative h-6 flex items-center px-[9px]">
        <div className="relative w-full h-[2px] rounded-full bg-[var(--border-hairline)]">
          <div
            className="absolute top-0 bottom-0 rounded-full bg-[var(--accent-primary)]"
            style={{
              left: `${leftPct}%`,
              width: `${Math.max(0, rightPct - leftPct)}%`,
            }}
          />
        </div>

        {props.mode === "range" && (
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={sliderMinVal}
            aria-label={`${label} ${props.fromLabel} slider`}
            onChange={(e) => {
              const raw = Number(e.target.value);
              const clamped = Math.min(raw, sliderMaxVal);
              props.onChange(clamped, props.valueMax);
            }}
            className="studio-range-input absolute inset-x-0 top-0 w-full h-full"
            style={{ zIndex: sliderMinVal >= max - step ? 3 : 2 }}
          />
        )}

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={sliderMaxVal}
          aria-label={`${label} ${props.toLabel} slider`}
          onChange={(e) => {
            const raw = Number(e.target.value);
            if (props.mode === "range") {
              const clamped = Math.max(raw, sliderMinVal);
              props.onChange(props.valueMin, clamped);
            } else {
              props.onChange(raw);
            }
          }}
          className="studio-range-input absolute inset-x-0 top-0 w-full h-full"
          style={{ zIndex: 2 }}
        />
      </div>
    </div>
  );
}
