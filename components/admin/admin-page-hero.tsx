import type { ReactNode } from "react"

/** Enquadramentos renderizados no Blender (design/blender/rei_scene.py → public/3d/banners). */
export type AdminBanner = "crown" | "crown34" | "top" | "pedestal" | "hero2" | "low" | "profile" | "throne"

/**
 * Cabecalho cinematografico das paginas do painel: render 3D ao fundo, assunto a direita,
 * texto a esquerda sobre um degrade escuro. Os filhos sao o conteudo original do cabecalho
 * (bloco de titulo + acoes).
 */
export function AdminPageHero({
  banner,
  children,
  className = "",
}: {
  banner: AdminBanner
  children: ReactNode
  className?: string
}) {
  const base = `/3d/banners/${banner}`
  return (
    <header
      className={`admin-hero relative isolate overflow-hidden rounded-3xl border border-primary/15 bg-card ${className}`}
    >
      <picture className="pointer-events-none absolute inset-0 -z-10">
        <source
          type="image/avif"
          srcSet={`${base}-1200.avif 1200w, ${base}-2400.avif 2400w`}
          sizes="(min-width: 1024px) 75vw, 100vw"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${base}-1200.webp`}
          srcSet={`${base}-1200.webp 1200w, ${base}-2400.webp 2400w`}
          sizes="(min-width: 1024px) 75vw, 100vw"
          alt=""
          aria-hidden="true"
          decoding="async"
          className="h-full w-full object-cover object-[78%_50%] opacity-50 sm:opacity-90"
        />
      </picture>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-card via-card/80 to-transparent" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-card/85 via-transparent to-transparent" />
      <div className="flex flex-col justify-end gap-6 p-6 sm:p-8 lg:min-h-[250px] lg:flex-row lg:items-end lg:justify-between xl:p-10">
        {children}
      </div>
    </header>
  )
}
