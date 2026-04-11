'use client'

import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { QuickBriefDialog } from './QuickBriefDialog'
import type { Asset, Client, Profile } from '@/types'

type AssetWithClient = Asset & { client: { id: string; name: string } | null }

interface ContentOrganizerProps {
  assets: AssetWithClient[]
  clients: Pick<Client, 'id' | 'name'>[]
  profiles: Pick<Profile, 'id' | 'full_name' | 'role'>[]
}

export function ContentOrganizer({ assets, clients, profiles }: ContentOrganizerProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [filterClient, setFilterClient] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'video' | 'image'>('all')
  const [search, setSearch] = useState('')
  const [showBriefDialog, setShowBriefDialog] = useState(false)

  const filtered = useMemo(() => {
    return assets.filter((a) => {
      if (filterClient && a.client_id !== filterClient) return false
      if (filterType !== 'all' && a.type !== filterType) return false
      if (search) {
        const q = search.toLowerCase()
        if (
          !a.name.toLowerCase().includes(q) &&
          !a.tags.some((t) => t.toLowerCase().includes(q))
        ) return false
      }
      return true
    })
  }, [assets, filterClient, filterType, search])

  const selectedAssets = useMemo(
    () => assets.filter((a) => selectedIds.includes(a.id)),
    [assets, selectedIds]
  )

  const selectionClientId = useMemo(() => {
    if (selectedIds.length === 0) return null
    const clientIds = [...new Set(selectedAssets.map((a) => a.client_id))]
    return clientIds.length === 1 ? clientIds[0] : null
  }, [selectedAssets, selectedIds])

  const canBrief = selectedIds.length > 0 && selectionClientId !== null
  const mixedClients = selectedIds.length > 0 && selectionClientId === null

  function toggleAsset(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const inputClass =
    'px-3 py-2 text-sm rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors'

  return (
    <>
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <select
          value={filterClient}
          onChange={(e) => setFilterClient(e.target.value)}
          className={cn(inputClass, 'min-w-[160px]')}
        >
          <option value="">All clients</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <div className="flex rounded-lg border border-[var(--border)] overflow-hidden text-sm">
          {(['all', 'video', 'image'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={cn(
                'px-3 py-2 transition-colors',
                filterType === t
                  ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-medium'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              )}
            >
              {t === 'all' ? 'All' : t === 'video' ? 'Videos' : 'Images'}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search name or tag…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={cn(inputClass, 'flex-1 min-w-[200px]')}
        />

        {selectedIds.length > 0 && (
          <button
            onClick={() => setSelectedIds([])}
            className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            Clear selection
          </button>
        )}
      </div>

      {/* Asset list */}
      {assets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-12 h-12 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center mb-3">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none" className="text-[var(--text-muted)]">
              <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
              <rect x="9" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
              <rect x="1" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
              <rect x="9" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </div>
          <p className="text-sm font-medium text-[var(--text-primary)]">No assets yet</p>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Upload assets from a client&apos;s Assets page first.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <p className="text-sm text-[var(--text-muted)]">No assets match your filters.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2 pb-24">
          {filtered.map((asset) => {
            const selected = selectedIds.includes(asset.id)
            return (
              <button
                key={asset.id}
                onClick={() => toggleAsset(asset.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all',
                  selected
                    ? 'border-[var(--accent)] bg-[var(--accent-subtle)]'
                    : 'border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)]'
                )}
              >
                {/* Checkbox */}
                <div
                  className={cn(
                    'w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors',
                    selected
                      ? 'bg-[var(--accent)] border-[var(--accent)]'
                      : 'border-[var(--border)]'
                  )}
                >
                  {selected && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>

                {/* Type icon */}
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center shrink-0">
                  {asset.type === 'video' ? (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-[var(--text-muted)]">
                      <rect x="1" y="3" width="10" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M11 6l4-2v8l-4-2V6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-[var(--text-muted)]">
                      <rect x="1" y="1" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                      <circle cx="5.5" cy="5.5" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M1 11l4-4 3 3 2-2 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>

                {/* Name + client */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{asset.name}</p>
                  {asset.client && (
                    <p className="text-xs text-[var(--text-muted)] truncate">{asset.client.name}</p>
                  )}
                </div>

                {/* Tags */}
                {asset.tags.length > 0 && (
                  <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                    {asset.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 text-xs rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border)]"
                      >
                        {tag}
                      </span>
                    ))}
                    {asset.tags.length > 3 && (
                      <span className="text-xs text-[var(--text-muted)]">+{asset.tags.length - 3}</span>
                    )}
                  </div>
                )}

                {/* Type badge */}
                <span className="text-xs text-[var(--text-muted)] uppercase shrink-0 hidden sm:block">
                  {asset.type}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Sticky selection bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 px-5 py-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-lg z-40 whitespace-nowrap">
          <span className="text-sm text-[var(--text-primary)]">
            <span className="font-semibold">{selectedIds.length}</span>{' '}
            asset{selectedIds.length !== 1 ? 's' : ''} selected
            {!mixedClients && selectedAssets[0]?.client?.name && (
              <span className="text-[var(--text-muted)]">
                {' · '}{selectedAssets[0].client!.name}
              </span>
            )}
          </span>
          {mixedClients && (
            <span className="text-xs text-amber-400">
              Select from one client to create a brief
            </span>
          )}
          <Button
            variant="primary"
            size="sm"
            disabled={!canBrief}
            onClick={() => setShowBriefDialog(true)}
          >
            Create Brief
          </Button>
        </div>
      )}

      {showBriefDialog && selectionClientId && (
        <QuickBriefDialog
          clientId={selectionClientId}
          selectedAssets={selectedAssets}
          profiles={profiles}
          onClose={() => setShowBriefDialog(false)}
        />
      )}
    </>
  )
}
