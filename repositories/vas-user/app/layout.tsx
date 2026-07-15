import type { Metadata } from 'next'
import ReduxProvider from '@/components/event-booking/ReduxProvider'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'

const notoSansJP = { variable: '--font-noto-sans-jp' };

export const metadata: Metadata = {
  title: 'イベント予約 | Hapaniss',
  description: 'セミナー・イベントを検索・予約できるプラットフォーム',
  generator: 'Next.js',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={notoSansJP.variable} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <ReduxProvider>{children}</ReduxProvider>
        <Toaster />
      </body>
    </html>
  )
}
