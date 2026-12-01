"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { ShoppingBag, Menu, X, Clock, MapPin, Phone } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useAdmin } from "@/lib/admin-context"
import { getStoreStatus } from "@/lib/store-status"

interface HeaderProps {
  onCartClick: () => void
  onInfoClick: () => void
}

export function Header({ onCartClick, onInfoClick }: HeaderProps) {
  const { totalItems } = useCart()
  const { store } = useAdmin()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const isOpen = getStoreStatus(store.hours)

  return (
    <motion.header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled ? "glass-bar border-b border-white/[0.06] shadow-[0_10px_30px_-20px_rgba(0,0,0,0.9)]" : "border-b border-transparent bg-transparent"
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-2">
            <div className="relative h-12 w-12 flex-shrink-0 drop-shadow-[0_4px_14px_rgba(226,184,92,0.25)]">
              <Image
                src="/logo/rei-dos-salgados-emblema.svg"
                alt={store.name}
                fill
                className="object-cover"
                sizes="48px"
              />
            </div>
            <div>
              <h1 className="font-serif text-[17px] font-semibold leading-tight tracking-tight">{store.name}</h1>
              <div className="flex items-center gap-1">
                <span className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-red-500"}`} />
                <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{isOpen ? "Aberto agora" : "Fechado"}</span>
              </div>
            </div>
          </div>
        </div>

        <nav className="hidden items-center gap-9 md:flex">
          <button onClick={onInfoClick} className="group relative py-1 text-[13px] uppercase tracking-[0.16em] text-foreground/70 transition-colors hover:text-foreground">
            Sobre
            <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
          </button>
          <a href="#cardapio" className="group relative py-1 text-[13px] uppercase tracking-[0.16em] text-foreground/70 transition-colors hover:text-foreground">
            Cardápio
            <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
          </a>
          <a
            href={`https://wa.me/${store.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative py-1 text-[13px] uppercase tracking-[0.16em] text-foreground/70 transition-colors hover:text-foreground"
          >
            Contato
            <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
          </a>
        </nav>

        <button
          onClick={onCartClick}
          className="relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label={`Carrinho com ${totalItems} itens`}
        >
          <span className="btn-gold h-11 w-11">
            <ShoppingBag className="h-[18px] w-[18px]" />
          </span>
          <AnimatePresence>
            {totalItems > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -right-1 -top-1 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[11px] font-bold text-background ring-2 ring-background"
              >
                {totalItems}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-bar overflow-hidden border-t border-white/[0.06] md:hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              <button
                onClick={() => { onInfoClick(); setMobileMenuOpen(false) }}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors text-left"
              >
                <Clock className="h-4 w-4 text-primary" />
                <span className="text-sm">Horários e informações</span>
              </button>
              <a
                href="#cardapio"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors"
              >
                <MapPin className="h-4 w-4 text-primary" />
                <span className="text-sm">Cardápio</span>
              </a>
              <a
                href={`https://wa.me/${store.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors"
              >
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-sm">Contato via WhatsApp</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

