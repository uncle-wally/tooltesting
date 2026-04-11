'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate } from '@/lib/utils'
import { BRIEF_STATUS_LABELS, BRIEF_STATUS_COLORS, AD_FORMAT_LABELS } from '@/types'
import type { Brief } from '@/types'

interface BriefTableProps {
  briefs: Brief[]
  clientId: string
}

export function BriefTable({ briefs, clientId }: BriefTableProps) {
  if (!briefs.length) {
    return (
      <EmptyState
        title="No briefs yet"
        description="Create your first creative brief to start planning ad campaigns."
        icon={
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
            <path d="M3 2h10a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M5 6h6M5 9h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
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
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Brief</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Status</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Format</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Due</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Updated</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {briefs.map((brief) => (
            <tr key={brief.id} className="hover:bg-[var(--bg-elevated)] transition-colors group">
              <td className="px-4 py-3">
                <Link
                  href={`/clients/${clientId}/briefs/${brief.id}`}
                  className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                >
                  {brief.title}
                </Link>
                {brief.objective && (
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate max-w-xs">{brief.objective}</p>
                )}
              </td>
              <td className="px-4 py-3">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${BRIEF_STATUS_COLORS[brief.status]}`}>
                  {BRIEF_STATUS_LABELS[brief.status]}
                </span>
              </td>
              <td className="px-4 py-3 text-[var(--text-muted)]">
                {brief.ad_format ? AD_FORMAT_LABELS[brief.ad_format] : '—'}
              </td>
              <td className="px-4 py-3 text-[var(--text-muted)]">
                {brief.due_date ? formatDate(brief.due_date, 'MMM d') : '—'}
              </td>
              <td className="px-4 py-3 text-[var(--text-muted)]">
                {formatDate(brief.updated_at, 'MMM d')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
