import type { Metadata, Viewport } from 'next'
import { Inter, Manrope } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { WalletProvider } from '@/lib/wallet-context'
import { TransactionProvider } from '@/lib/transaction-context'
import { LanguageProvider } from '@/lib/language-context'
import { AppThemeProvider } from '@/lib/theme-context'
import { CurrencyProvider } from '@/lib/currency-context'
import { PasswordGuard } from '@/components/password-guard'
import { TokenCacheInitializer } from '@/components/token-cache-initializer'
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
  title: 'Veyra - AI 安全钱包',
  description: 'Veyra 是一款自托管 AI 安全钱包。签名前，AI 帮你看懂资产和授权的变化，由你决定是否签名。',
  generator: 'v0.app',
  manifest: '/manifest.json',
  // PWA / Add to Home Screen
  applicationName: 'Veyra',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Veyra',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      {
        url: '/veyra.svg',
        type: 'image/svg+xml',
        sizes: 'any',
      },
      {
        url: '/logo.png',
        type: 'image/png',
        sizes: '256x256',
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
  themeColor: '#020B15',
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
        {/* Preload network icons for faster switching */}
        <link rel="preload" href="/networks/ethereum.png" as="image" />
        <link rel="preload" href="/networks/base.png" as="image" />
        <link rel="preload" href="/networks/arbitrum.png" as="image" />
        <link rel="preload" href="/networks/optimism.png" as="image" />
        {/* Preload commonly used token icons */}
        <link rel="preload" href="/tokens/eth.png" as="image" />
        <link rel="preload" href="/tokens/usdc.png" as="image" />
        <link rel="preload" href="/tokens/usdt.png" as="image" />
        <link rel="preload" href="/tokens/dai.png" as="image" />
        <link rel="preload" href="/tokens/weth.png" as="image" />
        <link rel="preload" href="/tokens/link.png" as="image" />
        <link rel="preload" href="/tokens/uni.png" as="image" />
        <link rel="preload" href="/tokens/aave.png" as="image" />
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
                    'slate': 'theme-slate',
                    'rose': 'theme-rose',
                    'frost': 'theme-frost',
                    'pearl': 'theme-pearl',
                    'dusk': 'theme-dusk',
                    'sky': 'theme-sky',
                    'fuchsia': 'theme-fuchsia',
                    'charcoal': 'theme-charcoal',
                    'scarlet': 'theme-scarlet'
                  };
                  var htmlBgMap = {
                    'violet': '#020B15',
                    'lavender': '#020B15',
                    'azure': '#020B15',
                    'cyan': '#020B15',
                    'midnight': '#020B15',
                    'coral': '#020B15',
                    'slate': '#020B15',
                    'rose': '#020B15',
                    'frost': '#ffffff',
                    'pearl': '#ffffff',
                    'dusk': '#ffffff',
                    'sky': '#ffffff',
                    'fuchsia': '#ffffff',
                    'charcoal': '#ffffff',
                    'scarlet': '#ffffff'
                  };
                  var html = document.documentElement;
                  var selectedTheme = theme || 'lavender';
                  if (themeClasses[selectedTheme]) {
                    html.classList.add(themeClasses[selectedTheme]);
                  }
                  // Set background immediately to avoid flash
                  html.style.background = htmlBgMap[selectedTheme] || '#020B15';
                  // Set dark/light mode
                  var lightThemes = ['frost', 'pearl', 'dusk', 'sky', 'fuchsia', 'charcoal', 'scarlet'];
                  if (lightThemes.indexOf(selectedTheme) !== -1) {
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
        <TokenCacheInitializer />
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
