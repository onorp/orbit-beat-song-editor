import { COUNT_COLORS, LANE_COLORS } from "@/constants/lanes";

export const drawNote = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  lane: number,
  count: number,
  { selected = false, alpha = 1 }: { selected?: boolean; alpha?: number } = {},
) => {
  ctx.globalAlpha = alpha;

  ctx.fillStyle = COUNT_COLORS[count - 1];
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = LANE_COLORS[lane];
  ctx.lineWidth = 2;
  ctx.stroke();

  if (selected) {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `bold ${Math.round(radius)}px ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(count.toString(), x, y + 0.5);

  ctx.globalAlpha = 1;
};

export const clampScroll = (
  scrollX: number,
  duration: number,
  viewWidth: number,
  zoomLevel: number,
) =>
  Math.max(0, Math.min(scrollX, Math.max(0, duration - viewWidth / zoomLevel)));
