import QRCode from "qrcode";
import { formatDate, formatTime } from "@/lib/format";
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

const W = 1080;
const H = 1350;

function fontFamily() {
  return getComputedStyle(document.body).fontFamily || "sans-serif";
}

// shorten a line until it fits the width, with an ellipsis
function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > max) t = t.slice(0, -1);
  return t + "…";
}

export async function drawPoster(r: DonationRequest, url: string) {
  await document.fonts.ready;
  const family = fontFamily();
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser can't draw the poster");
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  // logo mark and name
  const mark = (x: number, y: number, s: number) => {
    ctx.fillStyle = DOT;
    for (const [cx, cy] of [[6, 8], [23, 6], [24, 23]]) {
      ctx.beginPath();
      ctx.arc(x + cx * s, y + cy * s, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(x + 13 * s, y + 17 * s, 5.4 * s, 0, Math.PI * 2);
    ctx.fill();
  };
  mark(80, 72, 2.2);
  ctx.fillStyle = INK;
  ctx.font = font(700, 44);
  ctx.textBaseline = "middle";
  ctx.fillText(SITE_NAME, 160, 106);

  // headline
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = MUTED;
  ctx.font = font(600, 30);
  ctx.fillText("BLOOD DONOR NEEDED", 80, 250);
  const first = r.recipientName.trim().split(/\s+/)[0] || r.recipientName;
  ctx.fillStyle = INK;
  ctx.font = font(600, 76);
  ctx.fillText(fit(ctx, `Blood for ${first}`, W - 160 - 300), 80, 340);

  // blood group disc
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(W - 200, 290, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = font(700, r.bloodGroup.length > 2 ? 104 : 124);
  ctx.fillText(r.bloodGroup.replace("-", "−"), W - 200, 300);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // details card
  const top = 470;
  ctx.fillStyle = CARD;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(80, top, W - 160, 430, 28);
  ctx.fill();
  ctx.stroke();

  const rows: [string, string][] = [
    ["HOSPITAL", r.hospitalName],
    ["PLACE", `${r.recipientUpazila}, ${r.recipientDistrict}`],
    ["WHEN", `${formatDate(r.donationDate)} at ${formatTime(r.donationTime)}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = top + 90 + i * 125;
    ctx.fillStyle = MUTED;
    ctx.font = font(600, 26);
    ctx.fillText(label, 130, y);
    ctx.fillStyle = INK;
    ctx.font = font(600, 44);
    ctx.fillText(fit(ctx, value, W - 260), 130, y + 54);
  });

  // qr code
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, url, { width: 260, margin: 1, color: { dark: INK, light: CARD } });
  const qy = 960;
  ctx.fillStyle = CARD;
  ctx.beginPath();
  ctx.roundRect(80, qy, 300, 300, 24);
  ctx.fill();
  ctx.stroke();
  ctx.drawImage(qr, 100, qy + 20, 260, 260);

  ctx.fillStyle = INK;
  ctx.font = font(600, 40);
  ctx.fillText("Can you help?", 430, qy + 90);
  ctx.fillStyle = MUTED;
  ctx.font = font(400, 30);
  ctx.fillText("Scan the code to see the request", 430, qy + 145);
  ctx.fillText("and confirm that you can donate.", 430, qy + 187);
  ctx.font = font(400, 24);
  ctx.fillText(fit(ctx, url.replace(/^https?:\/\//, ""), W - 510), 430, qy + 260);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not make the poster"))), "image/png"),
  );
}
