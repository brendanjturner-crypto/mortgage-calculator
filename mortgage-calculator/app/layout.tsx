import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Mortgage Repayment Calculator | Free Home Loan Calculator',
  description: 'Calculate your mortgage repayments instantly. Free mortgage calculator with monthly/weekly payments, total interest, and amortisation schedule. Find out how much your home loan will cost.',
  keywords: ['mortgage repayment calculator', 'home loan calculator', 'mortgage calculator', 'mortgage interest calculator', 'how much will my mortgage cost', 'loan repayment calculator'],
  authors: [{ name: 'Mortgage Calculator' }],
  openGraph: {
    title: 'Mortgage Repayment Calculator | Free Home Loan Calculator',
    description: 'Calculate your mortgage repayments instantly. Free mortgage calculator with monthly/weekly payments, total interest, and amortisation schedule.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mortgage Repayment Calculator | Free Home Loan Calculator',
    description: 'Calculate your mortgage repayments instantly. Free mortgage calculator with monthly/weekly payments, total interest, and amortisation schedule.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d9488',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} bg-background`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "Mortgage Repayment Calculator",
              "description": "Calculate your mortgage repayments instantly with monthly/weekly payments, total interest, and amortisation schedule.",
              "applicationCategory": "FinanceApplication",
              "operatingSystem": "Any",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "browserRequirements": "Requires JavaScript",
            }),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
