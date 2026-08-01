'use client'

import { useState } from 'react'
import { formatRelativeDate, formatDate } from '@/lib/utils'
import type { BriefVersion, Profile } from '@/types'

interface VersionHistoryProps {
  versions: BriefVersion[]
  profiles: Profile[]
}

export function VersionHistory({ versions, profiles }: VersionHistoryProps) {
  const [expanded, setExpanded] = useState<string | null>(null)

  function getCreatorName(createdBy: string | null) {
    if (!createdBy) return 'System'
    const p = profiles.find((pr) => pr.id === createdBy)
    return p?.full_name ?? 'Unknown'
  }

  if (!versions.length) {
    return <p className="text-sm text-[var(--text-muted)]">No version history yet.</p>
  }

  return (
    <div className="space-y-1">
      {versions.map((v) => {
        const snap = v.snapshot as Record<string, string | null>
        const isExpanded = expanded === v.id
        return (
          <div key={v.id} className="rounded-lg border border-[var(--border)] overflow-hidden">
            <button
              onClick={() => setExpanded(isExpanded ? null : v.id)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded">
                  v{v.version_num}
                </span>
                <span className="text-sm text-[var(--text-secondary)]">{getCreatorName(v.created_by)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-muted)]" title={formatDate(v.created_at, 'MMM d, yyyy HH:mm')}>
                  {formatRelativeDate(v.created_at)}
                </span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  className={`text-[var(--text-muted)] transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                >
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </button>

            {isExpanded && (
              <div className="px-3 pb-3 border-t border-[var(--border)] bg-[var(--bg-elevated)]">
                <dl className="mt-2 space-y-1.5">
                  {Object.entries(snap).map(([key, val]) => {
                    if (!val || key === 'client_id') return null
                    const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
                    return (
                      <div key={key} className="grid grid-cols-3 gap-2">
                        <dt className="text-xs text-[var(--text-muted)] col-span-1">{label}</dt>
                        <dd className="text-xs text-[var(--text-secondary)] col-span-2 line-clamp-2">{val}</dd>
                      </div>
                    )
                  })}
                </dl>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
