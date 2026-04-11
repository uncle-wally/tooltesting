'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getInitials } from '@/lib/utils'
import type { Profile } from '@/types'
import toast from 'react-hot-toast'

interface HeaderProps {
  profile: Profile
  title?: string
}

export function Header({ profile, title }: HeaderProps) {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast.error(error.message)
    } else {
      router.push('/auth/login')
    }
  }

  return (
    <header className="h-14 flex items-center justify-between px-5 border-b border-[var(--border)] bg-[var(--bg-surface)] shrink-0">
      {title && (
        <h1 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h1>
      )}
      <div className="ml-auto flex items-center gap-3">
        <span className="text-sm text-[var(--text-muted)]">{profile.full_name}</span>
        <div className="relative group">
          <button className="w-8 h-8 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] text-xs font-semibold flex items-center justify-center hover:opacity-80 transition-opacity">
            {getInitials(profile.full_name)}
          </button>
          {/* Dropdown */}
          <div className="absolute right-0 top-full mt-1 w-48 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg shadow-xl invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all z-50">
            <div className="p-3 border-b border-[var(--border)]">
              <p className="text-xs font-medium text-[var(--text-primary)]">{profile.full_name}</p>
              <p className="text-xs text-[var(--text-muted)] capitalize">{profile.role}</p>
            </div>
            <div className="p-1">
              <button
                onClick={handleSignOut}
                className="w-full text-left px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-950/30 rounded-md transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
