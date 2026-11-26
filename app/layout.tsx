import { Nunito } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'
import { ChunkLoadErrorHandler } from '@/components/chunk-load-error-handler'

export const dynamic = 'force-dynamic'

const nunito = Nunito({ subsets: ['cyrillic', 'latin'], variable: '--font-sans', weight: ['400','600','700','800'] })

export const metadata = {
  title: 'Пропись-тренажёр',
  description: 'Каллиграфический тренажёр письма для детей — Больница для зверят',
  icons: { icon: '/favicon.svg', shortcut: '/favicon.svg', apple: '/icon-192.png' },
  manifest: '/manifest.webmanifest',
  openGraph: { title: 'Пропись-тренажёр', description: 'Каллиграфический тренажёр письма для детей', images: ['/og-image.png'] },
  appleWebApp: { capable: true, title: 'Прописи' },
}

export const viewport = {
  width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: 'cover' as const, themeColor: '#2F8F83',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning style={{ ['--font-cursive' as string]: "'PropisiSchool', cursive" }}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: `
          @font-face {
            font-family: 'PropisiSchool';
            src: url('/Propisi.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }
        `}} />
      </head>
      <body className={`${nunito.variable} font-sans antialiased`}
            style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {children}
        <Toaster />
        <ChunkLoadErrorHandler />
      </body>
    </html>
  )
}
