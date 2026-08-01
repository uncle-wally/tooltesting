import type { Metadata } from 'next'
import '../globals.css'
import { ToastProvider } from '@/components/providers/ToastProvider'
import { KotNav } from './_components/KotNav'

export const metadata: Metadata = {
  title: 'KOT Tracker',
  description: 'Knee + Back Ability combined-day workout tracker',
}

export default function KotLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">
        <div className="min-h-full flex flex-col">
          <KotNav />
          <main className="flex-1">{children}</main>
        </div>
        <ToastProvider />
      </body>
    </html>
  )
}
