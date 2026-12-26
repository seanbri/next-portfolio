import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Instrument_Sans, JetBrains_Mono } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages, getTranslations } from 'next-intl/server'
import { Backdrop } from '@/components/backdrop'
import { Footer } from '@/components/footer'
import { MotionProvider } from '@/components/motion-provider'
import { Nav } from '@/components/nav'
import { TwinProvider } from '@/components/twin/twin-provider'
import { profile } from '@/content/profile'
import { restorePausedMotion } from '@/lib/paused-motion-script'
import './globals.css'

// One family for headings and text keeps the page calm; weight and size carry the hierarchy.
const sans = Instrument_Sans({
  variable: '--font-sans-face',
  subsets: ['latin', 'latin-ext'],
})

// Only for code in the twin's answers.
const mono = JetBrains_Mono({
  variable: '--font-mono-face',
  subsets: ['latin'],
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  authors: [{ name: profile.name }],
}

export const viewport: Viewport = {
  themeColor: '#070708',
  colorScheme: 'dark',
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const t = await getTranslations('site')
  const { nav, ui, twin } = await getMessages()
  return (
    <html
      lang={await getLocale()}
      className={`${sans.variable} ${mono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: restorePausedMotion }} />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <NextIntlClientProvider messages={{ nav, ui, twin }}>
          <MotionProvider>
            <Backdrop />
            <TwinProvider>
              <a
                href="#content"
                className="text-ink fixed top-5 left-5 z-60 -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-medium focus:translate-y-0"
              >
                {t('skipToContent')}
              </a>
              <Nav />
              <main id="content" tabIndex={-1}>
                {children}
              </main>
              <Footer />
            </TwinProvider>
          </MotionProvider>
        </NextIntlClientProvider>
        {/* The script only exists on Vercel. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  )
}
