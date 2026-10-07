/**
 * 高DPIディスプレイでぼやけないようにCanvasの解像度を合わせる
 */
export const setupCanvas = (
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
) => {
  const dpr = window.devicePixelRatio || 1;
  const pixelWidth = Math.floor(width * dpr);
  const pixelHeight = Math.floor(height * dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  const ctx = canvas.getContext("2d");
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
};
