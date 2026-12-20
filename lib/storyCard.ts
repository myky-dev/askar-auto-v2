import { type Car } from "@/data/cars";
import { type Manager } from "@/data/managers";
import { assetUrl } from "./assets";
import { formatKgs, formatNumberSpaces, formatUsd, type Lang } from "./currency";
import { DICTIONARY } from "./i18n";

export type StoryCardTheme = "light" | "dark";

export type StoryCardOptions = {
  car: Car;
  manager: Manager;
  lang: Lang;
  exchangeRate: number;
  theme: StoryCardTheme;
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) break;
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (text.length > lines.join(" ").length && last.length > 3) {
      lines[maxLines - 1] = `${last.replace(/[.,;:\s]+$/, "")}…`;
    }
  }
  return lines;
}

export async function renderCarStoryCard(
  options: StoryCardOptions
): Promise<{ dataUrl: string; blob: Blob }> {
  const { car, manager, lang, exchangeRate, theme } = options;
  const t = DICTIONARY[lang];
  const W = 1080;
  const H = 1920;
  const isDark = theme === "dark";

  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with fallback system fonts
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  const palette = isDark
    ? {
        bg: "#090A0D",
        card: "#12141A",
        cardBorder: "rgba(255,255,255,0.09)",
        hairline: "rgba(255,255,255,0.08)",
        text: "#F5F6F8",
        sub: "#9A9FAD",
        muted: "#6E7382",
        badgeBg: "rgba(18,20,26,0.88)",
        badgeBorder: "rgba(255,255,255,0.16)",
        chipBg: "rgba(255,255,255,0.06)",
      }
    : {
        bg: "#F3F4F6",
        card: "#FFFFFF",
        cardBorder: "rgba(15,17,21,0.07)",
        hairline: "rgba(15,17,21,0.08)",
        text: "#0C0D10",
        sub: "#5B606B",
        muted: "#8B909C",
        badgeBg: "rgba(255,255,255,0.92)",
        badgeBorder: "rgba(255,255,255,0.95)",
        chipBg: "rgba(12,13,16,0.05)",
      };

  const displayFont = 'Manrope, -apple-system, "Segoe UI", sans-serif';
  const bodyFont = 'Onest, -apple-system, "Segoe UI", sans-serif';
  const monoFont = '"JetBrains Mono", ui-monospace, Menlo, monospace';

  // Canvas background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top architectural tone
  const grad = ctx.createLinearGradient(0, 0, 0, 620);
  grad.addColorStop(
    0,
    isDark ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.6)"
  );
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 620);

  // Top Brand Header
  const padX = 72;
  ctx.fillStyle = palette.text;
  ctx.font = `800 50px ${displayFont}`;
  ctx.textBaseline = "top";
  const brandLabel = "Askar Auto";
  ctx.fillText(brandLabel, padX, 118);

  const brandWidth = ctx.measureText(brandLabel).width;
  // Verified blue check
  const checkCx = padX + brandWidth + 28;
  const checkCy = 144;
  ctx.beginPath();
  ctx.arc(checkCx, checkCy, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#2563EB";
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(checkCx - 6.5, checkCy + 0.5);
  ctx.lineTo(checkCx - 1.5, checkCy + 5.5);
  ctx.lineTo(checkCx + 7, checkCy - 5);
  ctx.stroke();

  ctx.fillStyle = palette.sub;
  ctx.font = `500 26px ${bodyFont}`;
  ctx.fillText(t.brandSub, padX, 180);

  // Lot pill top-right
  ctx.font = `600 28px ${monoFont}`;
  const lotW = ctx.measureText(car.lot).width + 48;
  drawRoundedRect(ctx, W - padX - lotW, 128, lotW, 62, 31);
  ctx.fillStyle = palette.card;
  ctx.fill();
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = palette.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(car.lot, W - padX - lotW / 2, 159);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  // Main Showroom Card Container
  const cardX = 56;
  const cardY = 264;
  const cardW = W - cardX * 2; // 968
  const cardH = 1320;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 52);
  ctx.fillStyle = palette.card;
  ctx.fill();
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Concentric Hero Photo (52 - 20 = 32px)
  const imgPad = 20;
  const imgX = cardX + imgPad;
  const imgY = cardY + imgPad;
  const imgW = cardW - imgPad * 2; // 928
  const imgH = 580; // exact 16:10

  const heroImg = await loadImage(assetUrl(car.images[0]));
  ctx.save();
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 32);
  ctx.clip();
  ctx.fillStyle = isDark ? "#1C1F27" : "#E5E7EB";
  ctx.fillRect(imgX, imgY, imgW, imgH);
  if (heroImg) {
    drawCoverImage(ctx, heroImg, imgX, imgY, imgW, imgH);
  }
  ctx.restore();

  // Status badge on photo
  const locationLabel =
    car.location === "bishkek"
      ? t.locations.bishkek
      : car.location === "osh"
      ? t.locations.osh
      : t.locations.in_transit;
  const statusText =
    car.status === "available"
      ? `${t.statuses.available} · ${locationLabel}`
      : car.status === "in_transit"
      ? `${t.statuses.in_transit}${car.transit ? ` · ${t.card.approxDays(car.transit.etaDays)}` : ""}`
      : t.statuses[car.status];
  const dotColor =
    car.status === "available"
      ? "#10B981"
      : car.status === "in_transit"
      ? "#F59E0B"
      : car.status === "reserved"
      ? "#2563EB"
      : "#6B7280";

  ctx.font = `600 26px ${bodyFont}`;
  const badgeW = ctx.measureText(statusText).width + 78;
  drawRoundedRect(ctx, imgX + 26, imgY + 26, badgeW, 56, 28);
  ctx.fillStyle = palette.badgeBg;
  ctx.fill();
  ctx.strokeStyle = palette.badgeBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(imgX + 54, imgY + 54, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = dotColor;
  ctx.fill();

  ctx.fillStyle = palette.text;
  ctx.textBaseline = "middle";
  ctx.fillText(statusText, imgX + 74, imgY + 54);
  ctx.textBaseline = "top";

  // Card Content
  const cx = cardX + 52;
  const cw = cardW - 104;
  let cy = imgY + imgH + 54;

  // Title + Year
  ctx.fillStyle = palette.text;
  ctx.font = `800 58px ${displayFont}`;
  const carTitle = `${car.brand} ${car.model}`;
  ctx.fillText(carTitle, cx, cy);
  cy += 72;

  ctx.fillStyle = palette.sub;
  ctx.font = `600 30px ${monoFont}`;
  ctx.fillText(
    `${car.year}  ·  ${t.origins[car.origin]}  ·  ${car.customsCleared ? t.card.customsYes : t.card.customsNo}`,
    cx,
    cy
  );
  cy += 78;

  // Price USD + KGS
  ctx.fillStyle = palette.text;
  ctx.font = `700 84px ${monoFont}`;
  ctx.fillText(formatUsd(car.priceUsd), cx, cy);
  cy += 98;

  ctx.fillStyle = palette.sub;
  ctx.font = `500 32px ${monoFont}`;
  ctx.fillText(`≈ ${formatKgs(car.priceUsd, lang, exchangeRate)}`, cx, cy);
  cy += 76;

  // Divider
  ctx.strokeStyle = palette.hairline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + cw, cy);
  ctx.stroke();
  cy += 36;

  // 2x2 Specs Grid
  const specItems = [
    {
      label: t.detail.specLabels.engine,
      value: lang === "kg" ? car.engineKg : car.engineRu,
      mono: false,
    },
    {
      label: t.detail.specLabels.transmission,
      value: lang === "kg" ? car.transmissionKg : car.transmissionRu,
      mono: false,
    },
    {
      label: t.detail.specLabels.mileage,
      value: `${formatNumberSpaces(car.mileageKm)} ${t.card.km}`,
      mono: true,
    },
    {
      label: t.detail.specLabels.drive,
      value: lang === "kg" ? car.driveKg : car.driveRu,
      mono: false,
    },
  ];

  const colW = (cw - 32) / 2;
  specItems.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = cx + col * (colW + 32);
    const sy = cy + row * 102;
    ctx.fillStyle = palette.muted;
    ctx.font = `500 22px ${bodyFont}`;
    ctx.fillText(item.label, sx, sy);
    ctx.fillStyle = palette.text;
    ctx.font = item.mono ? `600 30px ${monoFont}` : `600 30px ${bodyFont}`;
    ctx.fillText(item.value, sx, sy + 32);
  });

  cy += 214;

  // Expert note (clamped 2 lines)
  const note = lang === "kg" ? car.expertNoteKg : car.expertNoteRu;
  if (note) {
    ctx.font = `400 26px ${bodyFont}`;
    ctx.fillStyle = palette.sub;
    const lines = wrapText(ctx, note, cw, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, cx, cy + idx * 38);
    });
  }

  // Bottom Manager Verification Strip (outside card)
  const footY = cardY + cardH + 62;
  drawRoundedRect(ctx, cardX, footY, cardW, 184, 42);
  ctx.fillStyle = palette.card;
  ctx.fill();
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Manager avatar
  const mgrImg = await loadImage(assetUrl(manager.avatar));
  const avX = cardX + 36;
  const avY = footY + 34;
  const avSize = 116;
  ctx.save();
  ctx.beginPath();
  ctx.arc(avX + avSize / 2, avY + avSize / 2, avSize / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = palette.chipBg;
  ctx.fillRect(avX, avY, avSize, avSize);
  if (mgrImg) {
    drawCoverImage(ctx, mgrImg, avX, avY, avSize, avSize);
  }
  ctx.restore();

  const textX = avX + avSize + 30;
  ctx.fillStyle = palette.muted;
  ctx.font = `600 20px ${bodyFont}`;
  ctx.fillText(t.detail.managerTitle.toUpperCase(), textX, footY + 38);

  ctx.fillStyle = palette.text;
  ctx.font = `700 34px ${displayFont}`;
  ctx.fillText(lang === "kg" ? manager.nameKg : manager.name, textX, footY + 68);

  ctx.fillStyle = palette.sub;
  ctx.font = `600 29px ${monoFont}`;
  ctx.fillText(manager.phone, textX, footY + 114);

  // Subtle domain tag bottom-right
  ctx.textAlign = "right";
  ctx.fillStyle = palette.muted;
  ctx.font = `600 22px ${monoFont}`;
  ctx.fillText("askarauto.kg", cardX + cardW - 40, footY + 80);
  ctx.textAlign = "left";

  const dataUrl = canvas.toDataURL("image/png");
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error("PNG encoding failed"));
    }, "image/png");
  });

  return { dataUrl, blob };
}

export function downloadStoryPng(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
