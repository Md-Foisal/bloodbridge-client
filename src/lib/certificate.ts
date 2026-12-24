import { formatDate } from "./format";
import { drawLogoMark } from "./logo-mark";
import { SITE_NAME, SITE_URL } from "./site";
import type { MyDonation } from "./types";

// a thank-you certificate for a finished donation. the page and the png read the same object
export interface CertificateData {
  name: string;
  group: string;
  hospital: string;
  place: string;
  date: string;
  number: string;
  host: string;
  fileName: string;
  // the requester said it happened
  confirmed: boolean;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function certificateData(
  d: Pick<MyDonation, "requestId" | "bloodGroup" | "hospitalName" | "recipientUpazila" | "recipientDistrict" | "donationDate" | "confirmedByRequester">,
  name: string,
  siteUrl = SITE_URL,
): CertificateData {
  return {
    name: name.trim() || "Donor",
    group: d.bloodGroup.replace("-", "−"),
    hospital: d.hospitalName,
    place: [d.recipientUpazila, d.recipientDistrict].filter(Boolean).join(", "),
    date: formatDate(d.donationDate),
    // the same number the api gives at /requests/:id/certificate
    number: `BB-${d.donationDate.slice(0, 10).replaceAll("-", "")}-${d.requestId.slice(-6).toUpperCase()}`,
    host: siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    fileName: `${slug(SITE_NAME)}-certificate-${d.donationDate.slice(0, 10)}.png`,
    confirmed: Boolean(d.confirmedByRequester),
  };
}

// light paper, like the donor card, so it prints and forwards the same everywhere
const C = { paper: "#f6f8f4", ink: "#13221e", muted: "#4a5953", line: "#c8d1c9", red: "#b4121f" };
const W = 1600;
const H = 1132;

export async function drawCertificate(c: CertificateData): Promise<Blob> {
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  await document.fonts.ready;
  await Promise.all([400, 600, 700].map((w) => document.fonts.load(font(w, 40)).catch(() => null)));

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Couldn't make the certificate");
  const text = (value: string, x: number, y: number, f: string, color: string, align: CanvasTextAlign = "left", spacing = 0) => {
    ctx.font = f;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(value, x, y);
  };
  // shrinks a long line until it fits the width
  const fit = (value: string, weight: number, size: number, max: number) => {
    let s = size;
    ctx.font = font(weight, s);
    while (s > 24 && ctx.measureText(value).width > max) ctx.font = font(weight, (s -= 2));
    return font(weight, s);
  };

  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeRect(60, 60, W - 120, H - 120);

  drawLogoMark(ctx, 120, 112, 64, C.red);
  text(SITE_NAME, 200, 158, font(700, 40), C.ink, "left", -0.5);

  text("CERTIFICATE OF DONATION", W / 2, 330, font(600, 28), C.muted, "center", 6);
  text(`Thank you, ${c.name}`, W / 2, 440, fit(`Thank you, ${c.name}`, 700, 92, W - 360), C.ink, "center", -1.5);
  text(`You gave ${c.group} blood at ${c.hospital}`, W / 2, 540, fit(`You gave ${c.group} blood at ${c.hospital}`, 400, 42, W - 360), C.ink, "center");
  text(`${c.place ? `${c.place}, on ` : "on "}${c.date}.`, W / 2, 600, font(400, 42), C.ink, "center");
  text("One donation can help save up to three lives.", W / 2, 680, font(400, 32), C.muted, "center");

  // the seal: a ring of words around the mark
  const sx = W / 2;
  const sy = 850;
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sx, sy, 104, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, sy, 66, 0, Math.PI * 2);
  ctx.stroke();
  const ring = `${SITE_NAME.toUpperCase()} · LIFE SAVER · `;
  ctx.font = font(700, 17);
  ctx.fillStyle = C.red;
  ctx.textAlign = "center";
  ctx.letterSpacing = "2px";
  const step = (Math.PI * 2) / ring.length;
  [...ring].forEach((ch, i) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(i * step);
    ctx.fillText(ch, 0, -80);
    ctx.restore();
  });
  drawLogoMark(ctx, sx - 34, sy - 36, 68, C.red);

  text(`No. ${c.number}`, 140, H - 132, font(600, 26), C.ink, "left", 1);
  if (c.confirmed) text("Confirmed by the requester", 140, H - 96, font(400, 22), C.muted);
  text(c.host, W - 140, H - 132, font(400, 26), C.muted, "right");

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't make the certificate"))), "image/png"));
}

export function saveBlob(blob: Blob, fileName: string) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(href);
}
