"use client"

import { useAdmin } from "@/lib/admin-context"

function Crown() {
  return (
    <picture className="shrink-0">
      <source type="image/avif" srcSet="/3d/crown-256.avif" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/3d/crown-256.webp" alt="" aria-hidden width={28} height={16} className="h-4 w-7 object-contain opacity-90" loading="lazy" />
    </picture>
  )
}

export function BrandStrip() {
  const { store } = useAdmin()
  const items = [
    "Salgados frescos",
    "Feitos com amor",
    "Os melhores ingredientes",
    store.city ? `Delivery em ${store.city}` : "Delivery",
    "Peça pelo WhatsApp",
  ]
  const row = [...items, ...items]

  return (
    <div className="relative overflow-hidden border-y border-border/70 bg-background py-5" aria-label="Nossos diferenciais">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent" />
      <ul className="flex w-max animate-marquee items-center gap-10 hover:[animation-play-state:paused]">
        {[...row, ...row].map((text, i) => (
          <li key={i} className="flex items-center gap-10" aria-hidden={i >= items.length}>
            <span className="whitespace-nowrap font-serif text-lg italic text-foreground/80 sm:text-xl">{text}</span>
            <Crown />
          </li>
        ))}
      </ul>
    </div>
  )
}
