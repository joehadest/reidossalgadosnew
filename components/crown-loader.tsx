export function CrownLoader({ label = "Carregando" }: { label?: string }) {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[hsl(30_10%_4%)]"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-6">
        <picture>
          <source type="image/avif" srcSet="/3d/crown-256.avif" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/3d/crown-256.webp" alt="" aria-hidden width={128} height={72} className="crown-loader h-auto w-32" />
        </picture>
        <div className="h-px w-28 loader-bar" />
        <p className="text-[11px] uppercase tracking-[0.3em] text-[hsl(35_10%_62%)]">{label}</p>
      </div>
    </div>
  )
}
