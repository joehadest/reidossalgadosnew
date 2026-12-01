// Pos-processamento dos renders do Blender -> assets otimizados em public/3d.
// Uso: node design/blender/postprocess.mjs
// Aplica bloom suave nos brilhos (ouro/particulas), leve grade de cor e vinheta,
// e exporta AVIF + WebP nos tamanhos usados pelo site.

import sharp from "sharp"
import { existsSync, mkdirSync, readdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const SRC = join(here, "renders")
const OUT = join(here, "..", "..", "public", "3d")
mkdirSync(OUT, { recursive: true })

async function bloom(file, { threshold = 0.72, strength = 0.32, vignette = 0.35 } = {}) {
  const img = sharp(join(SRC, file)).removeAlpha().toColourspace("srgb")
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const n = w * h

  // brilhos acima do limiar
  const bright = Buffer.alloc(n * 3)
  for (let i = 0; i < n; i++) {
    const r = data[i * 3] / 255
    const g = data[i * 3 + 1] / 255
    const b = data[i * 3 + 2] / 255
    const l = Math.max(r, g, b)
    const k = Math.max(0, l - threshold) / (1 - threshold)
    bright[i * 3] = Math.min(255, r * k * 255)
    bright[i * 3 + 1] = Math.min(255, g * k * 255)
    bright[i * 3 + 2] = Math.min(255, b * k * 255)
  }

  // blur em duas escalas (halo curto + longo)
  const glow = async (div, sigma) =>
    sharp(bright, { raw: { width: w, height: h, channels: 3 } })
      .resize(Math.round(w / div), Math.round(h / div))
      .blur(sigma)
      .resize(w, h, { kernel: "cubic" })
      .raw()
      .toBuffer()
  const [g1, g2] = await Promise.all([glow(4, 3), glow(10, 6)])

  const out = Buffer.alloc(n * 3)
  const cx = w / 2
  const cy = h / 2
  const maxd = Math.hypot(cx, cy)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const d = Math.hypot(x - cx, y - cy) / maxd
      const v = 1 - vignette * Math.pow(d, 2.2)
      for (let c = 0; c < 3; c++) {
        const base = data[i * 3 + c] / 255
        const add = (g1[i * 3 + c] * 0.55 + g2[i * 3 + c] * 0.45) / 255 * strength
        const screen = 1 - (1 - base) * (1 - add)
        out[i * 3 + c] = Math.max(0, Math.min(255, screen * v * 255))
      }
    }
  }
  return sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .modulate({ saturation: 1.12 })
    .linear(1.04, -3)
}

async function exportSizes(pipeline, name, widths, { alpha = false } = {}) {
  const buf = await pipeline.png().toBuffer()
  for (const width of widths) {
    const base = sharp(buf).resize({ width, withoutEnlargement: true })
    await base.clone().avif({ quality: alpha ? 60 : 55, effort: 6 }).toFile(join(OUT, `${name}-${width}.avif`))
    await base.clone().webp({ quality: alpha ? 86 : 82, alphaQuality: 90, effort: 6 }).toFile(join(OUT, `${name}-${width}.webp`))
    console.log("ok", name, width)
  }
}

// Hero desktop / mobile
await exportSizes(await bloom("hero_desktop.png"), "hero-desktop", [1280, 1920, 2560])
await exportSizes(await bloom("hero_mobile.png", { vignette: 0.25 }), "hero-mobile", [720, 1080])

// Assets transparentes (coroa e coxinha-rei)
for (const [file, name, widths] of [
  ["crown.png", "crown", [256, 640]],
  ["coxinha.png", "coxinha-rei", [320, 720]],
]) {
  const trimmed = await sharp(join(SRC, file)).trim({ threshold: 1 }).png().toBuffer()
  await exportSizes(sharp(trimmed).modulate({ saturation: 1.1 }), name, widths, { alpha: true })
}

// Banners 3:1 das paginas do painel admin
const BANNERS = join(OUT, "banners")
mkdirSync(BANNERS, { recursive: true })
for (const file of readdirSync(SRC).filter((f) => f.startsWith("banner_") && f.endsWith(".png"))) {
  const name = file.slice("banner_".length, -".png".length)
  const pipeline = await bloom(file, { vignette: 0.2 })
  const buf = await pipeline.png().toBuffer()
  for (const width of [1200, 2400]) {
    const base = sharp(buf).resize({ width })
    await base.clone().avif({ quality: 52, effort: 6 }).toFile(join(BANNERS, `${name}-${width}.avif`))
    await base.clone().webp({ quality: 80, effort: 6 }).toFile(join(BANNERS, `${name}-${width}.webp`))
  }
  console.log("ok banner", name, existsSync(join(BANNERS, `${name}-1200.webp`)))
}

// Imagem de compartilhamento (Open Graph)
await (await bloom("hero_desktop.png"))
  .resize(1200, 630, { fit: "cover", position: "right" })
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(join(OUT, "og-image.jpg"))
console.log("ok og-image")
