import type { Metadata, Viewport } from 'next'
import { Fraunces, Inter, JetBrains_Mono } from 'next/font/google'
import { AuthProvider } from '@/lib/auth-provider'
import { QueryProvider } from '@/lib/query-provider'
import { ThemeProvider } from '@/lib/theme-provider'
import { ToastProvider } from '@/lib/toast-provider'
import { NotificationsProvider } from '@/lib/notifications-provider'
import { CookieConsentProvider } from '@/lib/cookie-consent'
import { CookieConsentBanner } from '@/components/privacy/CookieConsentBanner'
import { SkipLink } from '@/components/layout/SkipLink'
import './globals.css'

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('talora-theme');
    var theme =
      stored === 'light' || stored === 'dark'
        ? stored
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    document.documentElement.dataset.theme = theme;
  } catch (error) {}
})();
`

const serviceWorkerScript = `
(function () {
  if (
    'serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.hostname === 'localhost')
  ) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
})();
`

export const metadata: Metadata = {
  title: { default: 'Talora Community', template: '%s · Talora Community' },
  description:
    'A curated employment community where every employer is personally verified.',
}

export const viewport: Viewport = {
  themeColor: '#F6F1E7',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: serviceWorkerScript }} />
      </head>
      <body className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable}`}>
        <SkipLink />
        <ThemeProvider>
          <CookieConsentProvider>
            <QueryProvider>
              <AuthProvider>
                <ToastProvider>
                  <NotificationsProvider>
                    {children}
                    <CookieConsentBanner />
                  </NotificationsProvider>
                </ToastProvider>
              </AuthProvider>
            </QueryProvider>
          </CookieConsentProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
