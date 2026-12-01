"use client"

import Image from "next/image"
import { MapPin, Phone, Instagram, ArrowUpRight } from "lucide-react"
import { useAdmin } from "@/lib/admin-context"

export function Footer() {
  const { store } = useAdmin()
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-[hsl(30_10%_3%)]">
      <div className="pointer-events-none absolute -right-40 top-0 h-[480px] w-[640px] bg-[radial-gradient(closest-side,hsl(40_66%_56%/0.10),transparent)]" />

      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-16 sm:px-8 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          {/* Chamada com o render 3D */}
          <div className="flex flex-col-reverse items-center gap-8 text-center sm:flex-row sm:items-end sm:text-left">
            <div className="flex-1">
              <p className="eyebrow">Peça agora</p>
              <h2 className="mt-4 font-serif text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl">
                Digno de <span className="text-gold italic">rei</span>.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{store.about}</p>
              <a
                href={`https://wa.me/${store.whatsapp}?text=${encodeURIComponent("Olá! Gostaria de fazer um pedido.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold mt-7 h-12 px-7 text-sm"
              >
                Pedir pelo WhatsApp
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
            <picture className="shrink-0">
              <source type="image/avif" srcSet="/3d/coxinha-rei-320.avif 320w, /3d/coxinha-rei-720.avif 720w" sizes="200px" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/3d/coxinha-rei-320.webp"
                srcSet="/3d/coxinha-rei-320.webp 320w, /3d/coxinha-rei-720.webp 720w"
                sizes="200px"
                alt="Coxinha coroada, símbolo do Rei dos Salgados"
                width={200}
                height={280}
                loading="lazy"
                className="h-auto w-40 drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)] sm:w-[200px]"
              />
            </picture>
          </div>

          {/* Informacoes */}
          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary">Contato</h3>
              <div className="mt-4 flex flex-col gap-3 text-sm text-foreground/70">
                <a href={`tel:${store.phone.replace(/\D/g, "")}`} className="flex items-center gap-2.5 transition-colors hover:text-foreground">
                  <Phone className="h-3.5 w-3.5 text-primary/80" />
                  {store.phone}
                </a>
                {store.instagram && (
                  <a
                    href={`https://instagram.com/${store.instagram.replace("@", "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 transition-colors hover:text-foreground"
                  >
                    <Instagram className="h-3.5 w-3.5 text-primary/80" />
                    {store.instagram}
                  </a>
                )}
              </div>
            </div>
            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary">Endereço</h3>
              <div className="mt-4 flex items-start gap-2.5 text-sm text-foreground/70">
                <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary/80" />
                <div>
                  <p>{store.address}</p>
                  <p>{store.city}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hairline mt-14" />

        <div className="mt-6 flex flex-col items-center justify-between gap-4 text-xs text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="relative h-8 w-8">
              <Image src="/logo/rei-dos-salgados-emblema.svg" alt="" fill className="object-cover" sizes="32px" />
            </div>
            <span>
              © {year} {store.name}. Todos os direitos reservados.
            </span>
          </div>
          <a href="/admin" className="transition-colors hover:text-foreground">
            Painel Admin
          </a>
        </div>
      </div>
    </footer>
  )
}
