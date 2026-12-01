import Link from "next/link"

export default function NotFound() {
  return (
    <div className="storefront flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center text-foreground">
      <picture>
        <source type="image/avif" srcSet="/3d/crown-256.avif" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/3d/crown-256.webp" alt="" aria-hidden width={112} height={63} className="crown-loader h-auto w-28" />
      </picture>
      <p className="eyebrow eyebrow-both mt-8">Erro 404</p>
      <h1 className="mt-4 font-serif text-5xl font-medium tracking-tight">
        Página <span className="text-gold italic">não encontrada</span>
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">O caminho que você procurou não existe no reino.</p>
      <Link href="/" className="btn-gold mt-8 h-12 px-7 text-sm">
        Voltar ao início
      </Link>
    </div>
  )
}
