import QRCode from "qrcode";
import { format, parseISO } from "date-fns";
import { region } from "@/components/home/map/current";
import { makeProjection } from "@/components/home/map/region";
import { formatTime } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";
import type { DonationRequest } from "@/lib/types";

// the poster is always the light theme, so it prints and reads the same everywhere
const PAPER = "#f1f4ee";
const CARD = "#ffffff";
const INK = "#13221e";
const MUTED = "#4a5953";
const RED = "#b4121f";
const DOT = "#7e948b";
const LINE = "#c8d1c9";

// 4:5, the size WhatsApp, Facebook and Instagram show without cropping
const W = 1080;
const H = 1350;
const P = 80;

// next/font gives the family a generated name, so it is read from the page
function fontFamily() {
  return getComputedStyle(document.body).fontFamily || "sans-serif";
}

// "Tue 30 Dec, 1:30 PM"
function when(date: string, time: string) {
  let day = date;
  try {
    day = format(parseISO(date), "EEE d MMM");
  } catch {
    // keep the date as it was typed
  }
  return time ? `${day}, ${formatTime(time)}` : day;
}

function host(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0];
  }
}

export async function drawPoster(r: DonationRequest, url: string) {
  const family = fontFamily();
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  await document.fonts.ready;
  // the heavy weights may not be on the page yet
  await Promise.all([400, 500, 600, 700].map((w) => document.fonts.load(font(w, 40)).catch(() => null)));

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser can't draw the poster");

  const dot = (x: number, y: number, radius: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  const rule = (y: number) => {
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(P, y);
    ctx.lineTo(W - P, y);
    ctx.stroke();
  };

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";

  // 1. logo mark and name, the urgency on the right
  const k = 56 / 30;
  dot(P + 6 * k, 78 + 8 * k, 2.6 * k, DOT);
  dot(P + 23 * k, 78 + 6 * k, 2.6 * k, DOT);
  dot(P + 24 * k, 78 + 23 * k, 2.6 * k, DOT);
  dot(P + 13 * k, 78 + 17 * k, 5.4 * k, RED);
  ctx.fillStyle = INK;
  ctx.font = font(700, 44);
  ctx.fillText(SITE_NAME, P + 72, 124);

  // requests made before urgency existed have none, they read as normal
  if (r.urgency === "critical" || r.urgency === "urgent") {
    const label = r.urgency === "critical" ? "CRITICAL" : "URGENT";
    ctx.font = font(600, 26);
    const w = ctx.measureText(label).width + 56;
    const x = W - P - w;
    ctx.beginPath();
    ctx.roundRect(x, 84, w, 52, 26);
    if (r.urgency === "critical") {
      ctx.fillStyle = RED;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
    } else {
      ctx.lineWidth = 3;
      ctx.strokeStyle = RED;
      ctx.stroke();
      ctx.fillStyle = RED;
    }
    ctx.fillText(label, x + 28, 120);
  }

  // 2. what is needed: the blood group, as big as fits left of the map
  ctx.fillStyle = MUTED;
  ctx.font = font(600, 28);
  ctx.letterSpacing = "4px";
  ctx.fillText("BLOOD DONOR NEEDED", P, 250);
  ctx.letterSpacing = "0px";

  const group = r.bloodGroup.replace("-", "−");
  let size = 330;
  ctx.font = font(700, size);
  while (ctx.measureText(group).width > 520 && size > 200) {
    size -= 10;
    ctx.font = font(700, size);
  }
  ctx.fillStyle = RED;
  ctx.fillText(group, P - 12, 540);

  // the region as dots, the recipient's place in red with a ring
  const box = { x: 640, y: 190, w: 360, h: 420 };
  const flat = makeProjection(region.points, 400, 0);
  const scale = Math.min(box.w / flat.width, box.h / flat.height);
  const left = box.x + (box.w - flat.width * scale) / 2;
  let hit: { x: number; y: number } | null = null;
  for (const p of region.points) {
    const at = flat.project(p.lat, p.lon);
    const x = left + at.x * scale;
    const y = box.y + at.y * scale;
    if (p.id === r.recipientDistrictId) hit = { x, y };
    else dot(x, y, 6.5, DOT);
  }
  if (hit) {
    // a paper halo so the dots behind do not touch the ring
    dot(hit.x, hit.y, 30, PAPER);
    dot(hit.x, hit.y, 13, RED);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(hit.x, hit.y, 28, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 3. the facts. the first name only, a poster gets forwarded to strangers
  const first = r.recipientName.trim().split(/\s+/)[0] || r.recipientName;
  const rows: [string, string][] = [
    ["FOR", first],
    ["HOSPITAL", r.hospitalName],
    ["WHERE", [r.recipientUpazila, r.recipientDistrict].filter(Boolean).join(", ")],
    ["WHEN", when(r.donationDate, r.donationTime)],
  ];
  const valueX = P + 220;
  const max = W - P - valueX;
  let y = 680;
  for (const [label, raw] of rows) {
    rule(y);
    ctx.fillStyle = MUTED;
    ctx.font = font(600, 24);
    ctx.letterSpacing = "3px";
    ctx.fillText(label, P, y + 54);
    ctx.letterSpacing = "0px";

    // long values step down to 36px, then end with an ellipsis
    const value = (raw || "-").trim();
    let fs = 44;
    ctx.fillStyle = INK;
    ctx.font = font(600, fs);
    while (ctx.measureText(value).width > max && fs > 36) {
      fs -= 2;
      ctx.font = font(600, fs);
    }
    let text = value;
    if (ctx.measureText(text).width > max) {
      while (text.length > 1 && ctx.measureText(text.trimEnd() + "…").width > max) text = text.slice(0, -1);
      text = text.trimEnd() + "…";
    }
    ctx.fillText(text, valueX, y + 58);
    y += 88;
  }
  rule(y);

  // 4. the code to scan
  const cardY = 1078;
  ctx.fillStyle = CARD;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(P, cardY, W - 2 * P, 192, 28);
  ctx.fill();
  ctx.stroke();

  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, url, { margin: 0, width: 304, errorCorrectionLevel: "M", color: { dark: INK, light: CARD } });
  const qx = P + 20;
  ctx.drawImage(qr, qx, cardY + 20, 152, 152);

  const tx = qx + 152 + 40;
  ctx.fillStyle = INK;
  ctx.font = font(600, 40);
  ctx.fillText("Scan to open this request", tx, cardY + 82);
  ctx.fillStyle = MUTED;
  ctx.font = font(400, 28);
  ctx.fillText("Log in, then tap Donate if you can give.", tx, cardY + 126);
  ctx.font = font(500, 24);
  ctx.fillText(host(url), tx, cardY + 166);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not make the poster"))), "image/png"),
  );
}
