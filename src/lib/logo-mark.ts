// the mark: a blood drop with a suspension bridge cut out of it (deck, two towers, the main cable).
// one set of paths for the svg in the header and for every picture drawn on a canvas

export const MARK_W = 40;
export const MARK_H = 44;
// a square box around the mark (it is taller than wide), so it takes the same room as before
export const MARK_BOX = `${-(MARK_H - MARK_W) / 2} 0 ${MARK_H} ${MARK_H}`;
export const MARK_DROP = "M20 2 C20 2 5 19 5 27 a15 15 0 0 0 30 0 C35 19 20 2 20 2Z";
export const MARK_CUTS = [
  { d: "M2 33 H38", width: 2.2 },
  { d: "M13 21 V33 M27 21 V33", width: 2.2 },
  { d: "M2 27 Q7.5 21 13 21 Q20 31 27 21 Q32.5 21 38 27", width: 1.6 },
] as const;

// draws the mark centred in a size px square at (x, y), with the bridge truly cut out: it is drawn on its own
// small canvas first, so whatever is under it on the picture shows through the cut
export function drawLogoMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const ratio = Math.max(2, Math.ceil(ctx.getTransform().a));
  const px = Math.ceil(size * ratio);
  const layer = document.createElement("canvas");
  layer.width = px;
  layer.height = px;
  const c = layer.getContext("2d");
  if (!c) return;
  c.scale(px / MARK_H, px / MARK_H);
  c.translate((MARK_H - MARK_W) / 2, 0);
  c.fillStyle = color;
  c.fill(new Path2D(MARK_DROP));
  c.globalCompositeOperation = "destination-out";
  c.lineCap = "round";
  for (const cut of MARK_CUTS) {
    c.lineWidth = cut.width;
    c.stroke(new Path2D(cut.d));
  }
  ctx.drawImage(layer, x, y, size, size);
}
