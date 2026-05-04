import type { Metadata, Viewport } from 'next'
import { Inter, Manrope } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { WalletProvider } from '@/lib/wallet-context'
import { TransactionProvider } from '@/lib/transaction-context'
import { LanguageProvider } from '@/lib/language-context'
import { AppThemeProvider } from '@/lib/theme-context'
import { CurrencyProvider } from '@/lib/currency-context'
import { PasswordGuard } from '@/components/password-guard'
import './globals.css'

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter',
})

const manrope = Manrope({ 
  subsets: ["latin"],
  variable: '--font-manrope',
})

export const metadata: Metadata = {
  title: 'Omniporta - AI 智能钱包',
  description: '让你的币真正属于你。AI 驱动的安全自托管钱包。',
  generator: 'v0.app',
  manifest: '/manifest.json',
  // PWA / Add to Home Screen
  applicationName: 'Omniporta',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Omniporta',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      {
        url: '/logo.png',
        type: 'image/png',
        sizes: '251x251',
      },
      {
        url: '/icon-192.png',
        type: 'image/png',
        sizes: '192x192',
      },
      {
        url: '/icon-512.png',
        type: 'image/png',
        sizes: '512x512',
      },
    ],
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#0D1520',
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN" className={`${inter.variable} ${manrope.variable} bg-background`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('app-theme');
                  var themeClasses = {
                    'violet': 'theme-violet',
                    'lavender': '',
                    'azure': 'theme-azure',
                    'cyan': 'theme-cyan',
                    'midnight': 'theme-midnight',
                    'coral': 'theme-coral',
                    'frost': 'theme-frost',
                    'pearl': 'theme-pearl',
                    'dusk': 'theme-dusk',
                    'sky': 'theme-sky',
                    'fuchsia': 'theme-fuchsia'
                  };
                  var htmlBgMap = {
                    'violet': '#0D1520',
                    'lavender': '#0D1520',
                    'azure': '#0D1520',
                    'cyan': '#0D1520',
                    'midnight': '#0D1520',
                    'coral': '#0D1520',
                    'frost': '#ffffff',
                    'pearl': '#ffffff',
                    'dusk': '#ffffff',
                    'sky': '#ffffff',
                    'fuchsia': '#ffffff'
                  };
                  var html = document.documentElement;
                  var selectedTheme = theme || 'lavender';
                  if (themeClasses[selectedTheme]) {
                    html.classList.add(themeClasses[selectedTheme]);
                  }
                  // Set background immediately to avoid flash
                  html.style.background = htmlBgMap[selectedTheme] || '#0D1520';
                  // Set dark/light mode
                  if (selectedTheme === 'frost' || selectedTheme === 'pearl' || selectedTheme === 'dusk' || selectedTheme === 'sky' || selectedTheme === 'fuchsia') {
                    html.classList.remove('dark');
                  } else {
                    html.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased bg-background" suppressHydrationWarning>
        <AppThemeProvider>
          <LanguageProvider>
            <CurrencyProvider>
              <PasswordGuard>
                <WalletProvider>
                  <TransactionProvider>
                    {children}
                  </TransactionProvider>
                </WalletProvider>
              </PasswordGuard>
            </CurrencyProvider>
          </LanguageProvider>
        </AppThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
