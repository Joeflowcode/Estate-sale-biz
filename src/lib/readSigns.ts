import { formatClock, weekdayShort } from "./hours";
import { isImageFile, readSalePhoto } from "./ocr";
import { parseMessySales } from "./parseList";
import { weekendDates } from "./weekend";
import {
  formatSignSales,
  normalizeSignSales,
  parseSignsModelText,
  type SignSale,
  type SignsHint,
} from "./signs";

export type SignReadResult =
  | {
      ok: true;
      source: "ai" | "ocr";
      sales: SignSale[];
      rawText: string;
      note: string;
    }
  | {
      ok: false;
      error: string;
      rawText?: string;
    };

const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.72;
const MAX_BYTES = 3_500_000;

function dataUrlPayload(dataUrl: string): { data: string; mimeType: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) throw new Error("Could not compress that photo.");
  return { mimeType: match[1] ?? "image/jpeg", data: match[2] ?? "" };
}

export async function compressSignPhoto(
  file: File,
): Promise<{ data: string; mimeType: string }> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    return dataUrlPayload(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
  } catch {
    if (file.size > MAX_BYTES) {
      throw new Error("That photo is too large. Move closer and snap again.");
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ""));
      reader.onerror = () => reject(new Error("Could not read that photo."));
      reader.readAsDataURL(file);
    });
    return dataUrlPayload(dataUrl);
  }
}

function hoursLabel(hours: unknown, fallback: unknown): string {
  if (typeof fallback === "string" && fallback.trim()) return fallback.trim();
  if (!Array.isArray(hours)) return "";
  return hours
    .map((entry) => {
      if (!entry || typeof entry !== "object") return "";
      const row = entry as { date?: string; open?: string; close?: string };
      if (!row.date || !row.open || !row.close) return "";
      return `${weekdayShort(row.date)} ${formatClock(row.open)}-${formatClock(row.close)}`;
    })
    .filter(Boolean)
    .join(", ");
}

function salesFromOcrText(text: string, hint: SignsHint): SignSale[] {
  const weekend = weekendDates(hint.windowStart || "", hint.windowEnd || "");
  return normalizeSignSales(
    parseMessySales(text, weekend).map((row) => ({
      name: row.name,
      address: row.address,
      hoursText: hoursLabel(row.hours, typeof row.hours === "string" ? row.hours : ""),
      lastDay: row.lastDay,
      notes: row.description,
    })),
  );
}

async function readWithAi(
  image: { data: string; mimeType: string },
  hint: SignsHint,
): Promise<SignReadResult | null> {
  try {
    const response = await fetch("/api/signs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image: image.data,
        mimeType: image.mimeType,
        city: hint.city,
        zip: hint.zip,
        windowStart: hint.windowStart,
        windowEnd: hint.windowEnd,
      }),
    });
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("json")) return null;
    const payload = (await response.json()) as {
      sales?: unknown;
      text?: string;
      error?: string;
      note?: string;
    };
    if (!response.ok) return null;
    let sales = normalizeSignSales(payload.sales);
    if (sales.length === 0 && payload.text) {
      sales = parseSignsModelText(payload.text);
    }
    if (sales.length === 0) return null;
    return {
      ok: true,
      source: "ai",
      sales,
      rawText: formatSignSales(sales),
      note:
        payload.note ||
        `AI read ${sales.length} sale${sales.length === 1 ? "" : "s"} from the signs. Fix any address before routing.`,
    };
  } catch {
    return null;
  }
}

async function readWithOcr(file: File, hint: SignsHint): Promise<SignReadResult> {
  const text = (await readSalePhoto(file)).trim();
  if (!text) {
    return {
      ok: false,
      error: "Could not read those signs. Move closer, or type the addresses.",
    };
  }
  const sales = salesFromOcrText(text, hint);
  if (sales.length > 0) {
    return {
      ok: true,
      source: "ocr",
      sales,
      rawText: formatSignSales(sales),
      note: "On-device OCR (AI signs unavailable). Fix streets before they become stops.",
    };
  }
  return {
    ok: true,
    source: "ocr",
    sales: [],
    rawText: text,
    note: "Could not split those signs into sales. Edit the text into one sale per block, then add it.",
  };
}

export async function readSignsFromPhoto(
  file: File,
  hint: SignsHint = {},
): Promise<SignReadResult> {
  if (!isImageFile(file)) {
    return { ok: false, error: "That file is not a photo." };
  }

  try {
    const image = await compressSignPhoto(file);
    const ai = await readWithAi(image, hint);
    if (ai) return ai;
    return await readWithOcr(file, hint);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not read that photo.",
    };
  }
}
