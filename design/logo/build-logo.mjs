// Gera a logo "Rei dos Salgados" (emblema + marca compacta) em SVG, PNG e favicons.
// Redesenho fiel a logo original: chef sorridente com coroa sobre o chapeu, faixa com o nome,
// rolos de massa cruzados, salgados (croissant, coxinha, pastel) e a borda circular pespontada.
// Uso: node design/logo/build-logo.mjs

import sharp from "sharp"
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, "..", "..")
const LOGO = join(root, "public", "logo")
const FAV = join(root, "public", "favicon")
mkdirSync(LOGO, { recursive: true })
mkdirSync(FAV, { recursive: true })

const INK = "#0b0a09"
const CREAM = "#f4ead6"

const defs = `
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f7e7b4"/>
      <stop offset="0.45" stop-color="#e2b85c"/>
      <stop offset="1" stop-color="#a87824"/>
    </linearGradient>
    <linearGradient id="goldH" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#a87824"/>
      <stop offset="0.5" stop-color="#f1d688"/>
      <stop offset="1" stop-color="#a87824"/>
    </linearGradient>
    <radialGradient id="bg" cx="0.5" cy="0.38" r="0.62">
      <stop offset="0" stop-color="#1c1712"/>
      <stop offset="1" stop-color="${INK}"/>
    </radialGradient>
  </defs>`

// ---------------------------------------------------------------- letras (monolinha)
// caixa de 20 de altura; largura por glifo
const GLYPHS = {
  R: { w: 11, d: "M0 20V0h6.2a5 5 0 0 1 0 10H0M5.4 10 11 20" },
  E: { w: 9.5, d: "M9.5 0H0v20h9.5M0 10h7.5" },
  I: { w: 4, d: "M0 0h4M2 0v20M0 20h4" },
  D: { w: 11, d: "M0 0h3.6C8.6 0 11 4.3 11 10s-2.4 10-7.4 10H0Z" },
  O: { w: 14, d: "M7 0C3.1 0 0 4.5 0 10s3.1 10 7 10 7-4.5 7-10S10.9 0 7 0Z" },
  S: { w: 10, d: "M9.6 3C8.6 1 7 0 5 0 2.3 0 .4 1.8.4 4.6c0 6.3 9.6 4.2 9.6 10.5C10 18.2 8 20 5 20c-2.2 0-4-1.1-5-3.2" },
  A: { w: 12.5, d: "M0 20 6.25 0l6.25 20M2.3 13.4h7.9" },
  L: { w: 9, d: "M0 0v20h9" },
  G: { w: 13, d: "M12.4 3.4C11 1.2 9 0 6.8 0 3 0 0 4.4 0 10s3 10 6.8 10c3.4 0 6.2-2.6 6.2-7.6V11H7.6" },
}

function word(text, { cx, y, size, tracking, space, color, stroke }) {
  const k = size / 20
  let width = 0
  const chars = [...text]
  chars.forEach((ch, i) => {
    if (ch === " ") width += space
    else width += GLYPHS[ch].w + (i < chars.length - 1 && chars[i + 1] !== " " ? tracking : 0)
  })
  let x = cx - (width * k) / 2
  let out = ""
  chars.forEach((ch, i) => {
    if (ch === " ") {
      x += space * k
      return
    }
    const g = GLYPHS[ch]
    out += `<path transform="translate(${x.toFixed(2)} ${y}) scale(${k})" d="${g.d}"/>`
    x += (g.w + (i < chars.length - 1 && chars[i + 1] !== " " ? tracking : 0)) * k
  })
  return `<g fill="none" stroke="${color}" stroke-width="${(stroke / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" vector-effect="none">${out}</g>`
}

// ---------------------------------------------------------------- elementos

const crown = (s = 1, tx = 0, ty = 0) => `
  <g transform="translate(${tx} ${ty}) scale(${s})">
    <path fill="url(#gold)" d="M200 140 189 99 209 121 223 90 241 115 256 76 271 115 289 90 303 121 323 99 312 140Z"/>
    <rect x="197" y="138" width="118" height="17" rx="3.5" fill="url(#gold)"/>
    <rect x="197" y="138" width="118" height="3" rx="1.5" fill="#fff3cf" opacity=".55"/>
    <g fill="url(#gold)">
      <circle cx="189" cy="96" r="6"/><circle cx="223" cy="86" r="6"/><circle cx="256" cy="71" r="7"/>
      <circle cx="289" cy="86" r="6"/><circle cx="323" cy="96" r="6"/>
    </g>
    <g fill="${INK}">
      <circle cx="226" cy="146.5" r="3.6"/><circle cx="286" cy="146.5" r="3.6"/>
      <path d="M256 140.5 261.5 146.5 256 152.5 250.5 146.5Z"/>
    </g>
    <path fill="#9b1b22" d="M256 142.8 259.7 146.5 256 150.2 252.3 146.5Z"/>
  </g>`

const chef = `
  <g fill="none" stroke="${CREAM}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <!-- chapeu -->
    <path d="M216 214c-19-3-24-33-2-42 1-21 29-27 42-12 13-15 41-9 42 12 22 9 17 39-2 42"/>
    <rect x="216" y="213" width="80" height="22" rx="3"/>
    <path d="M238 192v21M274 192v21"/>
    <!-- rosto -->
    <path d="M224 236v34c0 22 14 37 32 37s32-15 32-37v-34"/>
    <path d="M224 252c-13-3-16 22 0 22M288 252c13-3 16 22 0 22"/>
    <path d="M244 283q12 11 24 0"/>
    <!-- dolma -->
    <path d="M246 307v12M266 307v12"/>
    <path d="M190 372v-30c0-15 10-24 26-24h26l14 16 14-16h26c16 0 26 9 26 24v30"/>
    <path d="M256 334l22 26M242 318v14"/>
  </g>
  <g fill="${CREAM}"><circle cx="243" cy="262" r="5"/><circle cx="269" cy="262" r="5"/>
    <rect x="270" y="344" width="7" height="7" rx="1.5"/><rect x="284" y="344" width="7" height="7" rx="1.5"/></g>`

function rollingPin(mirror) {
  const t = mirror ? "translate(512 0) scale(-1 1)" : ""
  return `<g transform="${t}" stroke-linecap="round">
    <path d="M100 418 114 404M158 360 172 346" stroke="${CREAM}" stroke-width="6"/>
    <path d="M114 404 158 360" stroke="${CREAM}" stroke-width="15"/>
    <circle cx="97" cy="421" r="6" fill="${CREAM}"/><circle cx="175" cy="343" r="6" fill="${CREAM}"/>
  </g>`
}

const ribbon = `
  <g>
    <path fill="#8a6220" d="M118 366h40v46h-40l13-23Z"/>
    <path fill="#8a6220" d="M394 366h-40v46h40l-13-23Z"/>
    <path fill="#4a3412" d="M136 398 158 412V398ZM376 398 354 412V398Z"/>
    <path fill="url(#goldH)" d="M136 352h240v46H136Z"/>
    <path fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="1.4" d="M142 357h228M142 393h228"/>
  </g>`

const salgados = `
  <g fill="none" stroke="url(#gold)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
    <!-- croissant -->
    <path d="M180 452c5-24 47-24 52 0-8-6-17-8-26-8s-18 2-26 8Z"/>
    <path d="M195 436l3 10M206 431v13M217 436l-3 10"/>
    <!-- coxinha -->
    <path d="M256 414c6 11 19 22 19 33 0 9-8 14-19 14s-19-5-19-14c0-11 13-22 19-33Z"/>
    <!-- pastel -->
    <path d="M282 455c0-24 50-24 50 0Z"/>
    <path d="M288 451c1-15 37-15 38 0" stroke-dasharray="2.5 5"/>
  </g>
  <g fill="url(#gold)"><circle cx="252" cy="446" r="1.6"/><circle cx="260" cy="440" r="1.6"/><circle cx="259" cy="452" r="1.6"/><circle cx="249" cy="455" r="1.4"/></g>`

const rings = `
  <circle cx="256" cy="256" r="250" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="246" fill="none" stroke="url(#gold)" stroke-width="5"/>
  <circle cx="256" cy="256" r="236" fill="none" stroke="url(#gold)" stroke-width="1.2" opacity=".7"/>
  <circle cx="256" cy="256" r="224" fill="none" stroke="${CREAM}" stroke-opacity=".55" stroke-width="2" stroke-dasharray="9 8"/>
  <circle cx="256" cy="256" r="212" fill="none" stroke="url(#gold)" stroke-width="1.2" opacity=".7"/>
  <g fill="url(#gold)">
    <path d="M38 256l6-6 6 6-6 6Z"/><path d="M462 256l6-6 6 6-6 6Z"/>
  </g>`

const emblem = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Rei dos Salgados">
  <title>Rei dos Salgados</title>${defs}
  ${rings}
  ${rollingPin(false)}${rollingPin(true)}
  ${chef}
  ${crown()}
  ${ribbon}
  ${word("REI DOS SALGADOS", { cx: 256, y: 365, size: 20, tracking: 4.2, space: 13, color: INK, stroke: 2.9 })}
  ${salgados}
</svg>`

// Marca compacta (coroa sobre o chapeu) — mantida no script como alternativa; o site usa o emblema completo.
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Rei dos Salgados">
  <title>Rei dos Salgados</title>${defs}
  <circle cx="256" cy="256" r="250" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="240" fill="none" stroke="url(#gold)" stroke-width="12"/>
  <circle cx="256" cy="256" r="214" fill="none" stroke="${CREAM}" stroke-opacity=".5" stroke-width="5" stroke-dasharray="16 14"/>
  <g transform="translate(256 262) scale(1.85) translate(-256 -200)">
    <g fill="none" stroke="${CREAM}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M216 214c-19-3-24-33-2-42 1-21 29-27 42-12 13-15 41-9 42 12 22 9 17 39-2 42"/>
      <rect x="216" y="213" width="80" height="24" rx="3"/>
      <path d="M238 192v21M274 192v21"/>
    </g>
    ${crown(0.9, 25.6, 26)}
  </g>
</svg>`

// Lockup horizontal (marca + nome) para cabecalhos e documentos
const wordmark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" role="img" aria-label="Rei dos Salgados">
  <title>Rei dos Salgados</title>${defs}
  <g transform="translate(20 20) scale(0.5156)">${emblem.replace(/^[\s\S]*?<\/defs>/, "").replace(/<\/svg>\s*$/, "")}</g>
  ${word("REI DOS SALGADOS", { cx: 742, y: 112, size: 64, tracking: 4, space: 13, color: "url(#gold)", stroke: 6.5 })}
  <rect x="330" y="205" width="824" height="2" fill="url(#goldH)"/>
  <path d="M736 200l6-6 6 6-6 6Z" fill="url(#gold)"/>
</svg>`

writeFileSync(join(LOGO, "rei-dos-salgados-emblema.svg"), emblem)
writeFileSync(join(LOGO, "rei-dos-salgados-horizontal.svg"), wordmark)

const png = (svg, size) => sharp(Buffer.from(svg), { density: Math.max(72, (size / 512) * 72 * 2) }).resize(size, size).png({ compressionLevel: 9 })

await png(emblem, 1024).toFile(join(LOGO, "rei-dos-salgados-emblema.png"))
await png(emblem, 512).toFile(join(LOGO, "rei-dos-salgados-emblema-512.png"))
await sharp(Buffer.from(wordmark), { density: 144 }).resize(1200, 300).png().toFile(join(LOGO, "rei-dos-salgados-horizontal.png"))

// favicons
writeFileSync(join(FAV, "icon.svg"), emblem)
const sizes = { "favicon-16x16.png": 16, "favicon-32x32.png": 32, "apple-touch-icon.png": 180, "android-chrome-192x192.png": 192, "android-chrome-512x512.png": 512 }
for (const [name, size] of Object.entries(sizes)) {
  // apple-touch: fundo cheio (iOS nao respeita transparencia)
  const svg = name.startsWith("apple") ? emblem.replace('r="250" fill="url(#bg)"', 'r="400" fill="url(#bg)"') : emblem
  await png(svg, size).toFile(join(FAV, name))
}

// favicon.ico com PNGs 16/32/48 embutidos
const icoSizes = [16, 32, 48]
const pngs = await Promise.all(icoSizes.map((s) => png(emblem, s).toBuffer()))
const header = Buffer.alloc(6 + 16 * pngs.length)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(pngs.length, 4)
let offset = header.length
pngs.forEach((buf, i) => {
  const e = 6 + i * 16
  header.writeUInt8(icoSizes[i] % 256, e)
  header.writeUInt8(icoSizes[i] % 256, e + 1)
  header.writeUInt8(0, e + 2)
  header.writeUInt8(0, e + 3)
  header.writeUInt16LE(1, e + 4)
  header.writeUInt16LE(32, e + 6)
  header.writeUInt32LE(buf.length, e + 8)
  header.writeUInt32LE(offset, e + 12)
  offset += buf.length
})
writeFileSync(join(FAV, "favicon.ico"), Buffer.concat([header, ...pngs]))

writeFileSync(
  join(FAV, "site.webmanifest"),
  JSON.stringify(
    {
      name: "Rei dos Salgados",
      short_name: "Rei dos Salgados",
      icons: [
        { src: "/favicon/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/favicon/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
        { src: "/favicon/icon.svg", sizes: "any", type: "image/svg+xml" },
      ],
      theme_color: "#0b0a09",
      background_color: "#0b0a09",
      display: "standalone",
    },
    null,
    2,
  ),
)
console.log("logo ok")
