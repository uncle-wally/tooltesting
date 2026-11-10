import type { Metadata } from 'next'
import './globals.css'
import { ToastProvider } from '@/components/providers/ToastProvider'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import type { Profile } from '@/types'

export const metadata: Metadata = {
  title: 'Creative Command',
  description: 'Creative briefing, asset management, and performance tracking for home improvement agencies',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // The creative tracker runs without Supabase, so the shell must render when it isn't configured
  const supabaseConfigured =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  let profile: Profile | null = null
  if (supabaseConfigured) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      profile = data
    }
  }

  const isAuthRoute = !profile

  return (
    <html lang="en" className="h-full">
      <body className="h-full flex">
        {profile && !isAuthRoute ? (
          <>
            <Sidebar profile={profile} />
            <div className="flex flex-col flex-1 min-w-0">
              <Header profile={profile} />
              <main className="flex-1 overflow-y-auto">
                {children}
              </main>
            </div>
          </>
        ) : (
          <div className="flex-1">{children}</div>
        )}
        <ToastProvider />
      </body>
    </html>
  )
}
