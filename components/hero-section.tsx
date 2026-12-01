"use client"

import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { MapPin, ArrowDown, Bike } from "lucide-react"
import { useAdmin } from "@/lib/admin-context"
import { getStoreStatus } from "@/lib/store-status"

const ease = [0.22, 1, 0.36, 1] as const

function formatBRL(value: number) {
  return value.toFixed(2).replace(".", ",")
}

export function HeroSection() {
  const { store } = useAdmin()
  const isOpen = getStoreStatus(store.hours)
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  // Parallax suave do render 3D enquanto a pagina rola
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] })
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "12%"])
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "-18%"])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  // Ultima palavra do nome em dourado italico: "Rei dos *Salgados*"
  const words = store.name.trim().split(/\s+/)
  const lead = words.length > 1 ? words.slice(0, -1).join(" ") : ""
  const last = words[words.length - 1] ?? ""

  const minFee = store.deliveryFees.length > 0 ? Math.min(...store.deliveryFees.map((f) => f.fee)) : null
  const whatsappText = encodeURIComponent("Olá! Gostaria de fazer um pedido.")

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] items-end overflow-hidden bg-background"
      aria-label="Apresentação"
    >
      {/* Render 3D (Blender) com direcao de arte para desktop e mobile */}
      <motion.div
        className="absolute inset-x-0 top-0 h-[74svh] md:inset-0 md:h-auto"
        style={{ y: imageY }}
        initial={{ scale: reduceMotion ? 1 : 1.08, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.2, ease }}
      >
        <picture>
          <source
            media="(max-width: 767px)"
            type="image/avif"
            srcSet="/3d/hero-mobile-720.avif 720w, /3d/hero-mobile-1080.avif 1080w"
            sizes="100vw"
          />
          <source
            media="(max-width: 767px)"
            type="image/webp"
            srcSet="/3d/hero-mobile-720.webp 720w, /3d/hero-mobile-1080.webp 1080w"
            sizes="100vw"
          />
          <source
            type="image/avif"
            srcSet="/3d/hero-desktop-1280.avif 1280w, /3d/hero-desktop-1920.avif 1920w, /3d/hero-desktop-2560.avif 2560w"
            sizes="100vw"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/3d/hero-desktop-1920.webp"
            srcSet="/3d/hero-desktop-1280.webp 1280w, /3d/hero-desktop-1920.webp 1920w, /3d/hero-desktop-2560.webp 2560w"
            sizes="100vw"
            alt="Coxinha dourada usando uma coroa de ouro, sobre um pedestal de mármore negro"
            className="h-full w-full object-cover object-[50%_20%] md:object-[70%_50%]"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background via-background/70 to-transparent md:hidden" />
      </motion.div>

      {/* Camadas de leitura: escurece o lado do texto e funde com a pagina */}
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-background via-background/10 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-background/90 via-background/40 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background/80 to-transparent" />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative mx-auto w-full max-w-7xl px-5 pb-10 pt-28 sm:px-8 md:pb-24 lg:pb-32"
      >
        <div className="max-w-xl">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease }}
            className="eyebrow"
          >
            O melhor da cidade
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.65, ease }}
            className="mt-4 font-serif text-[2.6rem] font-medium leading-[0.98] tracking-[-0.02em] text-balance sm:mt-5 sm:text-6xl lg:text-[5.25rem]"
          >
            {lead && <span className="block text-foreground/95">{lead}</span>}
            <span className="text-gold block pb-2 italic">{last}</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.85, ease }}
            className="mt-4 max-w-md text-sm leading-relaxed text-foreground/70 sm:mt-5 sm:text-base"
          >
            {store.about} Salgados frescos, feitos com amor e os melhores ingredientes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1, ease }}
            className="mt-6 flex gap-3 sm:mt-8"
          >
            <a href="#cardapio" className="btn-gold h-12 flex-1 px-5 text-sm sm:flex-none sm:px-7">
              Ver cardápio
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href={`https://wa.me/${store.whatsapp}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass h-12 flex-1 px-5 text-sm sm:flex-none sm:px-7"
            >
              <span className="sm:hidden">WhatsApp</span>
              <span className="hidden sm:inline">Pedir pelo WhatsApp</span>
            </a>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.2 }}
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-foreground/60 sm:mt-10 sm:gap-x-6 sm:text-[13px]"
          >
            <li className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                {isOpen && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60" />}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${isOpen ? "bg-emerald-400" : "bg-red-500"}`} />
              </span>
              {isOpen ? "Aberto agora" : "Fechado no momento"}
            </li>
            {store.city && (
              <li className="hidden items-center gap-2 sm:flex">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {store.city}
              </li>
            )}
            {minFee !== null && (
              <li className="flex items-center gap-2">
                <Bike className="h-3.5 w-3.5 text-primary" />
                Entrega a partir de R$ {formatBRL(minFee)}
              </li>
            )}
          </motion.ul>
        </div>
      </motion.div>

      {/* Indicador de rolagem */}
      <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
        <span className="text-[10px] uppercase tracking-[0.3em] text-foreground/40">Role</span>
        <span className="relative h-10 w-px overflow-hidden bg-foreground/10">
          <span className="absolute inset-0 animate-scroll-cue bg-primary" />
        </span>
      </div>
    </section>
  )
}
