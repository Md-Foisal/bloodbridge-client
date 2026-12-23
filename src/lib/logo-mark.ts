// the mark: a blood drop with a bridge cut out of its lower part (an arch and its deck).
// one set of paths for the svg in the header and for every picture drawn on a canvas

export const MARK_VIEWBOX = 34;
export const MARK_DROP = "M17 3 C17 3 6 15.5 6 22 a11 11 0 0 0 22 0 C28 15.5 17 3 17 3Z";
export const MARK_ARCH = "M3 30 Q17 15 31 30";
export const MARK_DECK = "M3 24.6 H31";
export const MARK_ARCH_WIDTH = 2.6;
export const MARK_DECK_WIDTH = 1.6;

// draws the mark at (x, y), size px square, with the bridge truly cut out: it is drawn on its own small
// canvas first, so whatever is under it on the picture shows through the cut
export function drawLogoMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const ratio = Math.max(2, Math.ceil(ctx.getTransform().a));
  const px = Math.ceil(size * ratio);
  const layer = document.createElement("canvas");
  layer.width = px;
  layer.height = px;
  const c = layer.getContext("2d");
  if (!c) return;
  c.scale(px / MARK_VIEWBOX, px / MARK_VIEWBOX);
  c.fillStyle = color;
  c.fill(new Path2D(MARK_DROP));
  c.globalCompositeOperation = "destination-out";
  c.lineWidth = MARK_ARCH_WIDTH;
  c.stroke(new Path2D(MARK_ARCH));
  c.lineWidth = MARK_DECK_WIDTH;
  c.stroke(new Path2D(MARK_DECK));
  ctx.drawImage(layer, x, y, size, size);
}
