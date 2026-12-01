"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Minus, Flame, Cookie, CupSoda, Package, Search, UtensilsCrossed } from "lucide-react"
import Image from "next/image"
import { useAdmin } from "@/lib/admin-context"
import { useCart } from "@/lib/cart-context"
import { getStoreStatus } from "@/lib/store-status"
import { VariantModal } from "@/components/variant-modal"
import type { MenuItem, MenuItemVariant } from "@/lib/store-data"

const iconMap: Record<string, React.ReactNode> = {
  flame: <Flame className="h-4 w-4" />,
  cookie: <Cookie className="h-4 w-4" />,
  sandwich: <UtensilsCrossed className="h-4 w-4" />,
  "cup-soda": <CupSoda className="h-4 w-4" />,
  package: <Package className="h-4 w-4" />,
}

export function MenuSection() {
  const { categories, menuItems, store } = useAdmin()
  const isOpen = getStoreStatus(store.hours)
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id || "")
  const [searchQuery, setSearchQuery] = useState("")
  const navRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})
  const scrollLockRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const availableItems = useMemo(() => menuItems.filter((item) => item.available !== false), [menuItems])

  const categoriesWithItems = useMemo(
    () =>
      categories
        .map((cat) => ({ ...cat, items: availableItems.filter((item) => item.category === cat.id) }))
        .filter((cat) => cat.items.length > 0),
    [categories, availableItems]
  )

  const searchResults = useMemo(() => {
    if (!searchQuery) return []
    const q = searchQuery.toLowerCase()
    return availableItems.filter(
      (item) => item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
    )
  }, [searchQuery, availableItems])

  const categoryIdsKey = categoriesWithItems.map((c) => c.id).join(",")

  // Garante uma categoria ativa valida
  useEffect(() => {
    if (categoriesWithItems.length > 0 && !categoriesWithItems.some((c) => c.id === activeCategory)) {
      setActiveCategory(categoriesWithItems[0].id)
    }
  }, [categoriesWithItems, activeCategory])

  // Scroll-spy: atualiza a categoria ativa conforme a rolagem da pagina
  useEffect(() => {
    if (searchQuery) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (scrollLockRef.current) return
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveCategory(entry.target.id.replace("category-", ""))
          }
        }
      },
      { rootMargin: "-140px 0px -70% 0px", threshold: 0 }
    )
    categoriesWithItems.forEach((cat) => {
      const el = sectionRefs.current[cat.id]
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, categoryIdsKey])

  // Centraliza o botao da categoria ativa na barra horizontal
  useEffect(() => {
    const nav = navRef.current
    const btn = nav?.querySelector<HTMLButtonElement>(`[data-category="${activeCategory}"]`)
    if (!nav || !btn) return
    const navRect = nav.getBoundingClientRect()
    const btnRect = btn.getBoundingClientRect()
    nav.scrollTo({
      left: nav.scrollLeft + (btnRect.left - navRect.left) - navRect.width / 2 + btnRect.width / 2,
      behavior: "smooth",
    })
  }, [activeCategory])

  const scrollToCategory = (id: string) => {
    if (scrollLockRef.current) clearTimeout(scrollLockRef.current)
    scrollLockRef.current = setTimeout(() => {
      scrollLockRef.current = null
    }, 1000)
    setActiveCategory(id)
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <section id="cardapio" className="relative scroll-mt-20 pb-20 pt-20 sm:pt-28">
      {/* brilho dourado difuso atras do titulo */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(50%_60%_at_50%_0%,hsl(40_66%_56%/0.09),transparent_70%)]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center"
        >
          <picture>
            <source type="image/avif" srcSet="/3d/crown-256.avif 256w, /3d/crown-640.avif 640w" sizes="96px" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/3d/crown-256.webp"
              srcSet="/3d/crown-256.webp 256w, /3d/crown-640.webp 640w"
              sizes="104px"
              alt=""
              aria-hidden
              width={96}
              height={54}
              loading="lazy"
              className="h-auto w-24 drop-shadow-[0_12px_24px_rgba(226,184,92,0.25)]"
            />
          </picture>
          <p className="eyebrow eyebrow-both mt-6">Nosso cardápio</p>
          <h2 className="mt-4 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
            Escolha seus <span className="text-gold italic">favoritos</span>
          </h2>
          <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-[15px]">
            Salgados frescos, feitos com amor e os melhores ingredientes.
          </p>
        </motion.div>

        {/* Search */}
        <div className="relative mx-auto mt-10 max-w-xl">
          <Search className="pointer-events-none absolute left-5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-primary/80" />
          <input
            type="text"
            placeholder="Buscar no cardápio..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-full border border-white/[0.08] bg-white/[0.03] py-3.5 pl-12 pr-20 text-base text-foreground backdrop-blur placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 sm:text-sm"
            aria-label="Buscar item no cardápio"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Categories - barra fixa que acompanha a rolagem */}
      {!searchQuery && categoriesWithItems.length > 0 && (
        <div className="glass-bar sticky top-[72px] z-40 mt-10 border-y border-white/[0.06]">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div ref={navRef} className="flex gap-2 overflow-x-auto py-3 scrollbar-hide">
              {categoriesWithItems.map((cat) => (
                <button
                  key={cat.id}
                  data-category={cat.id}
                  onClick={() => scrollToCategory(cat.id)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-[13px] font-medium transition-all duration-300 ${
                    activeCategory === cat.id
                      ? "border-primary/60 bg-primary/15 text-primary shadow-[0_0_24px_-6px_hsl(40_66%_56%/0.5)]"
                      : "border-white/[0.07] text-muted-foreground hover:border-primary/30 hover:text-foreground"
                  }`}
                >
                  {iconMap[cat.icon]}
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Closed overlay */}
        {!isOpen && (
          <div className="mt-8 rounded-2xl border border-primary/25 bg-primary/[0.06] p-6 text-center">
            <p className="font-serif text-lg text-primary">Estamos fechados no momento</p>
            <p className="mt-1 text-sm text-muted-foreground">Pedidos temporariamente indisponíveis. Volte em breve!</p>
          </div>
        )}

        {searchQuery ? (
          <>
            <div className={`mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${!isOpen ? "pointer-events-none opacity-60" : ""}`}>
              <AnimatePresence mode="popLayout">
                {searchResults.map((item, index) => (
                  <MenuItemCard key={item.id} item={item} index={index} disabled={!isOpen} />
                ))}
              </AnimatePresence>
            </div>
            {searchResults.length === 0 && (
              <div className="mt-12 text-center">
                <p className="text-muted-foreground">Nenhum item encontrado.</p>
              </div>
            )}
          </>
        ) : (
          <div className={!isOpen ? "pointer-events-none opacity-60" : ""}>
            {categoriesWithItems.map((cat) => (
              <div
                key={cat.id}
                id={`category-${cat.id}`}
                ref={(el) => {
                  sectionRefs.current[cat.id] = el
                }}
                className="scroll-mt-40 pt-14"
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/30 text-primary">
                    {iconMap[cat.icon]}
                  </span>
                  <h3 className="font-serif text-2xl font-medium tracking-tight sm:text-3xl">{cat.name}</h3>
                  <span className="hairline hidden flex-1 sm:block" />
                  <span className="ml-auto shrink-0 text-[11px] uppercase tracking-[0.2em] text-muted-foreground sm:ml-0">
                    {cat.items.length} {cat.items.length === 1 ? "item" : "itens"}
                  </span>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cat.items.map((item, index) => (
                    <MenuItemCard key={item.id} item={item} index={index} disabled={!isOpen} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function MenuItemCard({ item, index, disabled }: { item: MenuItem; index: number; disabled?: boolean }) {
  const { items, addItem, updateQuantity } = useCart()
  const [variantModalOpen, setVariantModalOpen] = useState(false)

  const hasVariants = item.variants && item.variants.length > 0
  const availableVariants = item.variants?.filter((v) => v.available) || []

  const cartItemsForThis = items.filter((i) => i.itemId === item.id)
  const totalQty = cartItemsForThis.reduce((s, i) => s + i.quantity, 0)

  const handleAdd = () => {
    if (disabled) return
    if (hasVariants && availableVariants.length > 0) {
      setVariantModalOpen(true)
    } else {
      addItem(item)
    }
  }

  const handleSelectVariant = (variant: MenuItemVariant) => {
    if (disabled) return
    addItem(item, variant)
  }

  const canShowQuantity = !hasVariants && totalQty > 0
  const singleCartItem = !hasVariants ? items.find((i) => i.id === item.id) : null

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="card-luxe group flex gap-4 p-3.5"
      >
        <div className="relative h-[104px] w-[104px] flex-shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-white/[0.06]">
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="104px"
            quality={75}
            loading="lazy"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div>
            <h3 className="text-[15px] font-semibold leading-snug tracking-tight">{item.name}</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-col">
              {hasVariants && availableVariants.length > 0 && (
                <span className="whitespace-nowrap text-[10px] uppercase tracking-[0.12em] text-muted-foreground">A partir de</span>
              )}
              <span className="text-gold whitespace-nowrap font-serif text-lg font-semibold leading-tight">
                R${" "}
                {(hasVariants && availableVariants.length > 0
                  ? Math.min(...availableVariants.map((v) => v.price))
                  : item.price
                )
                  .toFixed(2)
                  .replace(".", ",")}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {canShowQuantity && singleCartItem ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center gap-2 rounded-full border border-primary/25 bg-primary/[0.08] px-1"
                >
                  <button
                    onClick={() => !disabled && updateQuantity(singleCartItem.id, singleCartItem.quantity - 1)}
                    disabled={disabled}
                    className="rounded-full p-1.5 text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
                    aria-label={`Remover ${item.name}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-semibold min-w-[20px] text-center">{singleCartItem.quantity}</span>
                  <button
                    onClick={() => !disabled && addItem(item)}
                    disabled={disabled}
                    className="rounded-full p-1.5 text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
                    aria-label={`Adicionar mais ${item.name}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ) : (
                <button
                  onClick={handleAdd}
                  disabled={disabled}
                  className="btn-gold h-9 shrink-0 gap-1 px-3.5 text-xs sm:px-4"
                  aria-label={`Adicionar ${item.name}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Adicionar
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {variantModalOpen && (
          <VariantModal
            item={item}
            onSelect={handleSelectVariant}
            onClose={() => setVariantModalOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
