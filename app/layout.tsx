import type { Metadata } from 'next'
import './globals.css'
import { ToastProvider } from '@/components/shared/Toast'

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_AGENCY_NAME ?? 'Travel Portal',
  description: 'Portal de documentos de viagem',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  )
}
