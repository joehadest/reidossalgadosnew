import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display, Space_Grotesk } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import { AdminProvider } from '@/lib/admin-context'
import { AdminDataWrapper } from '@/components/admin-data-wrapper'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' })
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  style: ['normal', 'italic'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Rei dos Salgados | O Melhor Lanche da Cidade',
  description: 'Rei dos Salgados - Delivery de salgados em Alto do Rodrigues RN. Peça online os melhores salgados da cidade!',
  openGraph: {
    title: 'Rei dos Salgados',
    description: 'Salgados frescos, feitos com amor. Peça online em Alto do Rodrigues RN.',
    images: [{ url: '/3d/og-image.jpg', width: 1200, height: 630, alt: 'Coxinha coroada sobre pedestal de mármore negro' }],
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', images: ['/3d/og-image.jpg'] },
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/favicon/favicon.ico', sizes: 'any' },
      { url: '/favicon/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/favicon/apple-touch-icon.png',
  },
  manifest: '/favicon/site.webmanifest',
}

export const viewport: Viewport = {
  themeColor: '#0b0a09',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  interactiveWidget: 'resizes-content',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${playfair.variable} font-sans antialiased`}>
        <AdminProvider>
          <AdminDataWrapper>
            {children}
          </AdminDataWrapper>
        </AdminProvider>
        <Toaster position="top-right" richColors />
        <Analytics />
      </body>
    </html>
  )
}
