import QRCode from "qrcode";
import { region } from "@/components/home/map/current";
import { makeProjection } from "@/components/home/map/region";
import { initials } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";

// everything the donor card shows, already formatted. the page and the png read the same object
export interface DonorCardData {
  name: string;
  image: string | null;
  bloodGroup: string | null;
  donorId: string;
  // "Mar 2025"
  memberSince: string | null;
  districtId: string | null;
  // "Dohar, Dhaka"
  place: string;
  // the chip in the corner
  chip: { tone: "ready" | "resting" | "off"; label: string };
  donations: number;
  // "30 Sep 2026" or "None yet"
  lastDonation: string;
  // "Now" or "29 Dec 2026"
  nextEligible: string;
  // where the qr code points
  link: string;
}

// the card is always the light palette, like the poster, so it prints and forwards the same everywhere
export const CARD_COLORS = {
  paper: "#f6f8f4",
  tile: "#ffffff",
  ink: "#13221e",
  muted: "#4a5953",
  red: "#b4121f",
  dot: "#7e948b",
  line: "#c8d1c9",
  ready: "#1f6b4a",
  resting: "#835400",
} as const;

// the layout is drawn on an 856 x 540 grid (the 1.586 bank card ratio). see design/round2/CARD.md
export const CARD_W = 856;
export const CARD_H = 540;
// where the dot map sits on the front
export const CARD_MAP = { x: 612, y: 116, w: 196, h: 256 };
export const CARD_NOTES = [
  "Bring a photo ID and eat a meal before you give.",
  "Whole blood needs 90 days between donations.",
  "The blood bank tests and cross-matches every unit.",
];

export const chipColors = (tone: DonorCardData["chip"]["tone"]) =>
  tone === "ready"
    ? { text: CARD_COLORS.ready, fill: "rgba(31, 107, 74, 0.12)" }
    : tone === "resting"
      ? { text: CARD_COLORS.resting, fill: "rgba(131, 84, 0, 0.12)" }
      : { text: CARD_COLORS.muted, fill: "#e6ebe3" };

export const groupText = (group: string | null) => (group ? group.replace("-", "−") : "?");
export const groupSize = (group: string | null) => (group && group.length > 2 ? 170 : 212);

export function cardHost(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0];
  }
}

const SCALE = 2;

function fontFamily() {
  return getComputedStyle(document.body).fontFamily || "sans-serif";
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    // without this the canvas can't be saved once a photo from another host is drawn on it
    img.crossOrigin = "anonymous";
    // a picture without a size of its own can't be cropped to the circle
    img.onload = () => resolve(img.naturalWidth > 0 && img.naturalHeight > 0 ? img : null);
    img.onerror = () => resolve(null);
    // photos from other hosts send no cors header, so they go through the app's own image route
    img.src = /^https?:\/\//.test(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=256&q=75` : src;
  });
}

export async function drawDonorCard(d: DonorCardData, side: "front" | "back" = "front"): Promise<Blob> {
  const C = CARD_COLORS;
  const family = fontFamily();
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  await document.fonts.ready;
  await Promise.all([400, 500, 600, 700].map((w) => document.fonts.load(font(w, 40)).catch(() => null)));

  const canvas = document.createElement("canvas");
  canvas.width = CARD_W * SCALE;
  canvas.height = CARD_H * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser can't draw the card");
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "alphabetic";

  const dot = (x: number, y: number, r: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const text = (value: string, x: number, y: number, f: string, fill: string, spacing = 0) => {
    ctx.font = f;
    ctx.fillStyle = fill;
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(value, x, y);
    ctx.letterSpacing = "0px";
  };
  const fit = (value: string, max: number) => {
    if (ctx.measureText(value).width <= max) return value;
    let t = value;
    while (t.length > 1 && ctx.measureText(t.trimEnd() + "…").width > max) t = t.slice(0, -1);
    return t.trimEnd() + "…";
  };
  const label = (value: string, x: number, y: number) => text(value.toUpperCase(), x, y, font(600, 19), C.muted, 1.5);
  const rule = (y: number) => {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(CARD_W - 48, y);
    ctx.stroke();
  };
  const qr = async (x: number, y: number, size: number) => {
    ctx.fillStyle = C.tile;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 8);
    ctx.fill();
    ctx.stroke();
    const code = document.createElement("canvas");
    await QRCode.toCanvas(code, d.link, { margin: 0, width: (size - 16) * SCALE * 2, errorCorrectionLevel: "M", color: { dark: C.ink, light: C.tile } });
    ctx.drawImage(code, x + 8, y + 8, size - 16, size - 16);
  };

  // the card itself, the corners stay see-through
  ctx.fillStyle = C.paper;
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, CARD_W - 1, CARD_H - 1, 28);
  ctx.fill();
  ctx.stroke();

  // the mark and the name, the same on both sides
  const k = 40 / 30;
  dot(44 + 6 * k, 40 + 8 * k, 2.6 * k, C.dot);
  dot(44 + 23 * k, 40 + 6 * k, 2.6 * k, C.dot);
  dot(44 + 24 * k, 40 + 23 * k, 2.6 * k, C.dot);
  dot(44 + 13 * k, 40 + 17 * k, 5.4 * k, C.red);
  text(SITE_NAME, 96, 71, font(700, 32), C.ink, -0.5);

  if (side === "front") {
    // availability chip, top right
    const chip = chipColors(d.chip.tone);
    ctx.font = font(600, 20);
    const cw = ctx.measureText(d.chip.label).width + 18 + 9 + 9 + 18;
    const cx = CARD_W - 44 - cw;
    ctx.fillStyle = chip.fill;
    ctx.beginPath();
    ctx.roundRect(cx, 38, cw, 44, 22);
    ctx.fill();
    dot(cx + 22.5, 60, 4.5, chip.text);
    text(d.chip.label, cx + 36, 67, font(600, 20), chip.text);

    label("Blood group", 48, 147);
    const size = groupSize(d.bloodGroup);
    text(groupText(d.bloodGroup), 42, 160 + size * 0.8, font(700, size), C.red, -size * 0.03);

    label("Donor ID", 400, 211);
    text(d.donorId, 400, 247, font(600, 28), C.ink, 0.56);
    label("Member since", 400, 299);
    text(d.memberSince ?? "-", 400, 335, font(600, 28), C.ink);

    // the region as dots, the donor's district ringed
    const box = CARD_MAP;
    const flat = makeProjection(region.points, 400, 0);
    const s = Math.min(box.w / flat.width, box.h / flat.height);
    const left = box.x + box.w - flat.width * s;
    const top = box.y + (box.h - flat.height * s) / 2;
    let hit: { x: number; y: number } | null = null;
    for (const p of region.points) {
      const at = flat.project(p.lat, p.lon);
      const x = left + at.x * s;
      const y = top + at.y * s;
      if (p.id === d.districtId) hit = { x, y };
      else dot(x, y, 3.2, C.dot);
    }
    if (hit) {
      dot(hit.x, hit.y, 16, C.paper);
      dot(hit.x, hit.y, 6.5, C.red);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hit.x, hit.y, 14, 0, Math.PI * 2);
      ctx.stroke();
    }

    rule(396);

    // photo, name and place
    const photo = d.image ? await loadImage(d.image) : null;
    ctx.save();
    ctx.beginPath();
    ctx.arc(84, 456, 36, 0, Math.PI * 2);
    ctx.clip();
    if (photo) {
      const m = Math.min(photo.naturalWidth, photo.naturalHeight);
      ctx.drawImage(photo, (photo.naturalWidth - m) / 2, (photo.naturalHeight - m) / 2, m, m, 48, 420, 72, 72);
    } else {
      ctx.fillStyle = "#e6ebe3";
      ctx.fillRect(48, 420, 72, 72);
      ctx.textAlign = "center";
      text(initials(d.name), 84, 465, font(600, 24), C.ink);
      ctx.textAlign = "left";
    }
    ctx.restore();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(84, 456, 36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = font(600, 30);
    text(fit(d.name, 540), 140, 453, font(600, 30), C.ink, -0.36);
    ctx.font = font(400, 21);
    text(fit(d.place || "Location not set", 540), 140, 484, font(400, 21), C.muted);

    await qr(712, 408, 96);
  } else {
    ctx.textAlign = "right";
    label("Donor card", CARD_W - 48, 67);
    ctx.textAlign = "left";
    text("Show this card at the blood bank", 48, 150, font(600, 34), C.ink, -0.58);

    const cols: [string, string, number][] = [
      ["Donations", String(d.donations), 48],
      ["Last donation", d.lastDonation, 250],
      ["Next eligible", d.nextEligible, 500],
    ];
    for (const [l, v, x] of cols) {
      label(l, x, 211);
      text(v, x, 247, font(600, 28), C.ink, -0.22);
    }
    rule(280);
    CARD_NOTES.forEach((n, i) => text(n, 48, 321 + i * 34, font(400, 21), C.muted));

    text("Scan to find donors with this group nearby", 48, 461, font(400, 19), C.muted);
    text(cardHost(d.link), 48, 492, font(600, 22), C.ink);
    await qr(680, 364, 128);
  }

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not make the card"))), "image/png"),
  );
}
