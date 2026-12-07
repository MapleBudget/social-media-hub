// Draws Original Abstract Placeholder Scenes For The Demo Covers (No Real Photos). Run: node scripts/generate-cover-art.mjs
import { writeFileSync } from "node:fs"
const SCENES = [
  ["#1e293b", "#475569", "#f97316"], ["#0f172a", "#1d4ed8", "#38bdf8"], ["#14532d", "#16a34a", "#bbf7d0"], ["#431407", "#c2410c", "#fdba74"],
  ["#2e1065", "#7c3aed", "#c4b5fd"], ["#082f49", "#0284c7", "#7dd3fc"], ["#3f1d1d", "#b91c1c", "#fecaca"], ["#172554", "#2563eb", "#bfdbfe"],
]
SCENES.forEach(([a, b, c], i) => {
  const s = (n) => ((i + 1) * 97 + n * 31) % 100
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
  <radialGradient id="r" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${c}" stop-opacity="0.9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
  <rect width="1080" height="1080" fill="url(#g)"/>
  <circle cx="${300 + s(1) * 5}" cy="${260 + s(2) * 3}" r="${300 + s(3)}" fill="url(#r)"/>
  <rect x="${140 + s(4)}" y="${560 + s(5)}" width="800" height="420" rx="36" fill="${a}" opacity="0.55"/>
  <rect x="${200 + s(4)}" y="${620 + s(5)}" width="520" height="36" rx="18" fill="${c}" opacity="0.8"/>
  <rect x="${200 + s(4)}" y="${690 + s(5)}" width="380" height="28" rx="14" fill="#ffffff" opacity="0.35"/>
  <rect x="${200 + s(4)}" y="${740 + s(5)}" width="440" height="28" rx="14" fill="#ffffff" opacity="0.25"/>
  <circle cx="${820 - s(6)}" cy="${780 + s(5)}" r="70" fill="${c}" opacity="0.7"/>
</svg>`
  writeFileSync(`public/demo/covers/scene-${i + 1}.svg`, svg)
})
console.log("cover art written")
