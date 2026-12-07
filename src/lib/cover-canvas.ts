// Draws A Cover In The "Editorial Card" Style: A White Title Panel On Top, A Photo Or Video Frame Below. 1080x1920.
export const W = 1080
export const H = 1920
const PANEL = 900

export type CoverSpec = { label: string; title: string[]; accent: string; focusY: number; zoom: number }

export function drawCover(ctx: CanvasRenderingContext2D, spec: CoverSpec, source: CanvasImageSource | null, sw: number, sh: number) {
  const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif"
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(0, 0, W, H)

  // Photo: Covers The Lower Area, Zoomed And Positioned By focusY (0 Top, 1 Bottom)
  const boxH = H - PANEL
  if (source && sw && sh) {
    const scale = Math.max(W / sw, boxH / sh) * spec.zoom
    const dw = sw * scale, dh = sh * scale
    const dx = (W - dw) / 2
    const dy = PANEL - (dh - boxH) * spec.focusY
    ctx.save()
    ctx.beginPath(); ctx.rect(0, PANEL, W, boxH); ctx.clip()
    ctx.drawImage(source, dx, dy, dw, dh)
    ctx.restore()
  } else {
    ctx.fillStyle = "#e5e7eb"; ctx.fillRect(0, PANEL, W, boxH)
  }
  ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(0, PANEL, W, 2)

  // Label And Title
  const x = 72
  ctx.fillStyle = spec.accent
  ctx.font = `600 40px ${font}`
  ctx.textBaseline = "alphabetic"
  ctx.fillText(spec.label.toUpperCase(), x, 390)
  const lines = spec.title.filter((l) => l.trim()).slice(0, 4)
  let size = lines.length > 3 ? 96 : 108
  ctx.font = `600 ${size}px ${font}`
  while (size > 60 && lines.some((l) => ctx.measureText(l).width > W - x * 2)) {
    size -= 4
    ctx.font = `600 ${size}px ${font}`
  }
  ctx.fillStyle = "#111111"
  lines.forEach((l, i) => ctx.fillText(l, x, 520 + i * size * 1.12))
}

export async function loadImage(src: string) {
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.src = src
  await img.decode()
  return img
}
