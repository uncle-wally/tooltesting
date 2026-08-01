'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const LINKS = [
  { href: '/kot', label: 'Today' },
  { href: '/kot/history', label: 'History' },
]

export function KotNav() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-surface)]">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-[var(--text-primary)]">Knee + Back Ability</p>
          <p className="text-xs text-[var(--text-muted)]">Combined day · 3×/week</p>
        </div>
        <nav className="flex items-center gap-1">
          {LINKS.map((link) => {
            const active = link.href === '/kot' ? pathname === '/kot' : pathname?.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
