import type { Metadata, Viewport } from 'next'
import { Inter, Manrope } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { WalletProvider } from '@/lib/wallet-context'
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
  themeColor: '#0B0F14',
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
                  var html = document.documentElement;
                  if (theme && themeClasses[theme]) {
                    html.classList.add(themeClasses[theme]);
                  } else {
                    html.classList.add('dark');
                  }
                  // Debug: 页面加载后检查背景色
                  setTimeout(function() {
                    var computedBg = getComputedStyle(html).backgroundColor;
                    var bodyBg = getComputedStyle(document.body).backgroundColor;
                    console.log('[v0] Theme:', theme || 'default (dark)');
                    console.log('[v0] HTML class:', html.className);
                    console.log('[v0] HTML background:', computedBg);
                    console.log('[v0] Body background:', bodyBg);
                    console.log('[v0] Match:', computedBg === bodyBg ? 'YES' : 'NO - 有差异!');
                  }, 100);
                } catch (e) { console.log('[v0] Theme init error:', e); }
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased min-h-screen bg-background" suppressHydrationWarning>
        <AppThemeProvider>
          <LanguageProvider>
            <CurrencyProvider>
              <PasswordGuard>
                <WalletProvider>
                  {children}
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
