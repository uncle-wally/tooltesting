'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate } from '@/lib/utils'
import type { Client } from '@/types'

interface ClientTableProps {
  clients: Client[]
}

function statusVariant(status: string) {
  return status === 'active' ? 'success' : status === 'paused' ? 'warning' : 'default'
}

export function ClientTable({ clients }: ClientTableProps) {
  if (!clients.length) {
    return (
      <EmptyState
        title="No clients yet"
        description="Add your first client to get started with briefs and assets."
        icon={
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
            <circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M1 13c0-2.761 2.239-4 5-4s5 1.239 5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        }
      />
    )
  }

  return (
    <div className="rounded-xl border border-[var(--border)] overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Client</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Industry</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Status</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Added</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {clients.map((client) => (
            <tr key={client.id} className="hover:bg-[var(--bg-elevated)] transition-colors group">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-xs font-semibold text-[var(--text-muted)] shrink-0">
                    {client.name.slice(0, 2).toUpperCase()}
                  </div>
                  <Link
                    href={`/clients/${client.id}`}
                    className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                  >
                    {client.name}
                  </Link>
                </div>
              </td>
              <td className="px-4 py-3 text-[var(--text-secondary)]">
                {client.industry ?? '—'}
              </td>
              <td className="px-4 py-3">
                <Badge variant={statusVariant(client.status)} className="capitalize">
                  {client.status}
                </Badge>
              </td>
              <td className="px-4 py-3 text-[var(--text-muted)]">
                {formatDate(client.created_at)}
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/clients/${client.id}`}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] opacity-0 group-hover:opacity-100 transition-all"
                >
                  View →
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
