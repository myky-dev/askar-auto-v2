import { LIMITS } from "./sanitize";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/avif",
]);

/**
 * Validates and compresses an uploaded raster image File client-side via <canvas>
 * so demo uploads stay fast, strip EXIF/metadata, reject SVG/HTML payloads,
 * and fit safely within localStorage quota.
 */
export async function compressImageFile(
  file: File,
  maxWidth = 960,
  maxHeight = 600,
  quality = 0.78
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has((file.type || "").toLowerCase())) {
    throw new Error("Unsupported image type");
  }
  if (file.size <= 0 || file.size > LIMITS.MAX_IMAGE_BYTES) {
    throw new Error("Image size out of bounds");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Failed to decode image"));
    el.src = dataUrl;
  });

  const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL("image/jpeg", quality);
}

export function generateDemoVin(year: number): string {
  const chars = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const safeYear = Math.min(2026, Math.max(2005, year || 2024));
  return `JT1AA${String(safeYear).slice(-2)}KG8${suffix}`;
}
