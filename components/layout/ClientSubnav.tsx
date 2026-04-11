'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

interface ClientSubnavProps {
  clientId: string
}

export function ClientSubnav({ clientId }: ClientSubnavProps) {
  const pathname = usePathname()
  const base = `/clients/${clientId}`

  const tabs = [
    { label: 'Overview', href: base },
    { label: 'Assets', href: `${base}/assets` },
    { label: 'Briefs', href: `${base}/briefs` },
    { label: 'Performance', href: `${base}/performance` },
  ]

  function isActive(href: string) {
    if (href === base) return pathname === base
    return pathname.startsWith(href)
  }

  return (
    <nav className="flex items-center gap-0.5 px-5 border-b border-[var(--border)] bg-[var(--bg-surface)]">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn(
            'px-3 py-3 text-sm font-medium border-b-2 transition-colors',
            isActive(tab.href)
              ? 'border-[var(--accent)] text-[var(--text-primary)]'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
