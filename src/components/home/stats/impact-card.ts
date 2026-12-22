import type { BandView } from "./use-band-data";

// the "Share impact" card: a 1200x630 picture drawn in the browser. loaded only when the button is used.
// always the light look, whatever theme the site is in: sage paper, a white sheet, ink, and the one red dot of the logo

type Share = NonNullable<BandView["share"]>;

const PAPER = "#f1f4ee";
const SHEET = "#ffffff";
const INK = "#13221e";
const MUTED = "#4a5953";
const RULE = "#d3dbd4";
const DOT = "#7e948b";
const RED = "#b4121f";

const EDGE = 36;
const LEFT = 104;

// the family next/font gives the page, so the card is set in the same Anek Latin
async function siteFont() {
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  try {
    await Promise.all([400, 500, 600, 700].map((w) => document.fonts.load(`${w} 40px ${family}`, "Aa0−/")));
    await document.fonts.ready;
  } catch {
    // the card is still drawn, in whatever the browser falls back to
  }
  return family;
}

export async function drawImpactCard(share: Share, opts: { name: string; story: string }): Promise<Blob> {
  const family = await siteFont();
  const W = share.width;
  const H = share.height;
  const right = W - LEFT;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("no canvas");

  const font = (weight: number, size: number) => {
    c.font = `${weight} ${size}px ${family}`;
  };
  const spacing = (em: number, size: number) => {
    if ("letterSpacing" in c) c.letterSpacing = `${em * size}px`;
  };
  const rule = (x1: number, y1: number, x2: number, y2: number) => {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = RULE;
    c.lineWidth = 1.5;
    c.stroke();
  };

  // paper and sheet
  c.fillStyle = PAPER;
  c.fillRect(0, 0, W, H);
  c.beginPath();
  c.roundRect(EDGE, EDGE, W - EDGE * 2, H - EDGE * 2, 28);
  c.fillStyle = SHEET;
  c.fill();
  c.strokeStyle = RULE;
  c.lineWidth = 1.5;
  c.stroke();
  c.textBaseline = "alphabetic";

  // the mark (three small dots and the red one) and the name, as in the site header
  const k = 1.5;
  const mx = LEFT;
  const my = 84;
  for (const [x, y] of [
    [6, 8],
    [23, 6],
    [24, 23],
  ]) {
    c.beginPath();
    c.arc(mx + x * k, my + y * k, 2.6 * k, 0, Math.PI * 2);
    c.fillStyle = DOT;
    c.fill();
  }
  c.beginPath();
  c.arc(mx + 13 * k, my + 17 * k, 5.4 * k, 0, Math.PI * 2);
  c.fillStyle = RED;
  c.fill();
  c.fillStyle = INK;
  font(700, 34);
  spacing(-0.025, 34);
  c.fillText(opts.name, mx + 30 * k + 14, my + 34);

  // the date, top right
  c.textAlign = "right";
  c.fillStyle = MUTED;
  font(500, 21);
  spacing(0, 21);
  c.fillText(share.asOf, right, my + 32);
  c.textAlign = "left";

  // the story
  c.fillStyle = INK;
  font(600, 58);
  spacing(-0.025, 58);
  c.fillText(opts.story, LEFT, 236);

  // the four numbers, a hairline between them
  const col = (right - LEFT) / share.numbers.length;
  rule(LEFT, 282, right, 282);
  share.numbers.forEach((num, i) => {
    const x = LEFT + i * col + (i ? 28 : 0);
    if (i) rule(LEFT + i * col, 318, LEFT + i * col, 436);
    c.fillStyle = MUTED;
    font(600, 17);
    spacing(0.08, 17);
    c.fillText(num.label.toUpperCase(), x, 338);
    // "61/64": the part after the slash is quieter
    const [main, rest] = num.text.split("/");
    c.fillStyle = INK;
    font(600, 84);
    spacing(-0.025, 84);
    c.fillText(main, x, 428);
    if (rest) {
      const w = c.measureText(main).width;
      c.fillStyle = MUTED;
      font(500, 38);
      spacing(0, 38);
      c.fillText(`/${rest}`, x + w + 4, 428);
    }
  });
  rule(LEFT, 472, right, 472);

  // the foot: the address on the left, the six-month line with its name on the right
  c.fillStyle = INK;
  font(600, 23);
  spacing(0, 23);
  c.fillText(share.host, LEFT, 532);

  if (share.line.length > 1) {
    const lw = 232;
    const lh = 44;
    const lx = right - lw;
    const ly = 502;
    const values = share.line.map((p) => p.value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const pts = values.map((v, i) => ({
      x: lx + (i * lw) / (values.length - 1),
      y: max === min ? ly + lh / 2 : ly + lh - ((v - min) / (max - min)) * lh,
    }));
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.lineTo(lx + lw, ly + lh + 8);
    c.lineTo(lx, ly + lh + 8);
    c.closePath();
    c.fillStyle = "rgba(19, 34, 30, 0.07)";
    c.fill();
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.stroke();
    const end = pts.at(-1)!;
    c.beginPath();
    c.arc(end.x, end.y, 5.5, 0, Math.PI * 2);
    c.fillStyle = INK;
    c.fill();
    c.textAlign = "right";
    c.fillStyle = MUTED;
    font(500, 19);
    c.fillText(share.lineLabel, lx - 28, 532);
    c.textAlign = "left";
  }

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no picture"))), "image/png"));
}
