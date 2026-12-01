"use client"

import { motion, AnimatePresence } from "framer-motion"
import { ShoppingBag } from "lucide-react"
import { useCart } from "@/lib/cart-context"

interface FloatingCartProps {
  onClick: () => void
}

export function FloatingCart({ onClick }: FloatingCartProps) {
  const { totalItems, totalPrice } = useCart()

  return (
    <AnimatePresence>
      {totalItems > 0 && (
        <motion.button
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          onClick={onClick}
          className="btn-gold !transition-[filter,box-shadow] fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 right-4 z-40 mx-auto max-w-md !justify-between !rounded-2xl px-5 py-4 md:hidden"
          aria-label={`Ver carrinho - ${totalItems} itens`}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1d1405] px-0.5 text-[10px] font-bold text-[#f7e7b4]">
                {totalItems}
              </span>
            </div>
            <span className="text-sm font-semibold">Ver carrinho</span>
          </div>
          <span className="font-display font-bold">
            R$ {totalPrice.toFixed(2).replace(".", ",")}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
