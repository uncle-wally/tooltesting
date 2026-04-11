'use client'

import { useState } from 'react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { copyToClipboard, buildDriveUrl } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { Asset } from '@/types'
import toast from 'react-hot-toast'

interface AssetPickerProps {
  assets: Asset[]
  selected: string[]
  onConfirm: (ids: string[]) => void
  onClose: () => void
}

export function AssetPicker({ assets, selected: initialSelected, onConfirm, onClose }: AssetPickerProps) {
  const [tab, setTab] = useState<'video' | 'image'>('video')
  const [selected, setSelected] = useState(new Set(initialSelected))
  const [search, setSearch] = useState('')

  const filtered = assets.filter((a) => {
    if (a.type !== tab) return false
    if (!search.trim()) return true
    return (
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
    )
  })

  function toggle(id: string) {
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const videos = assets.filter((a) => a.type === 'video')
  const images = assets.filter((a) => a.type === 'image')

  return (
    <Dialog
      open
      title="Browse Assets"
      description={`${selected.size} asset${selected.size !== 1 ? 's' : ''} selected`}
      onClose={onClose}
      size="xl"
    >
      {/* Tab + search */}
      <div className="flex items-center justify-between mb-4 -mt-1">
        <div className="flex items-center gap-1 bg-[var(--bg-base)] rounded-lg p-1">
          {(['video', 'image'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize',
                tab === t
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              )}
            >
              {t}s <span className="opacity-60 text-xs">{t === 'video' ? videos.length : images.length}</span>
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-lg bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] w-48 transition-colors"
        />
      </div>

      {/* Asset grid */}
      <div className="max-h-96 overflow-y-auto space-y-2 -mx-1 px-1">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-[var(--text-muted)]">No {tab}s found</div>
        ) : (
          filtered.map((asset) => {
            const isSelected = selected.has(asset.id)
            return (
              <div
                key={asset.id}
                onClick={() => toggle(asset.id)}
                className={cn(
                  'flex items-center justify-between px-3 py-2.5 rounded-lg border cursor-pointer transition-all',
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-subtle)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={cn(
                    'w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors',
                    isSelected ? 'bg-[var(--accent)] border-[var(--accent)]' : 'border-[var(--border-strong)]'
                  )}>
                    {isSelected && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">{asset.name}</p>
                    {asset.tags.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {asset.tags.slice(0, 4).map((tag) => (
                          <Badge key={tag} className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={async (e) => {
                    e.stopPropagation()
                    const url = asset.drive_url ?? buildDriveUrl(asset.drive_file_id)
                    await copyToClipboard(url)
                    toast.success('Drive link copied')
                  }}
                  title="Copy Drive link"
                  className="ml-3 shrink-0 p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M6 10.5l4-5M4.5 7l-2.5 2.5a3.536 3.536 0 000 5 3.536 3.536 0 005 0L9.5 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M6.5 4l2.5-2.5a3.536 3.536 0 015 0 3.536 3.536 0 010 5L11.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            )
          })
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--border)]">
        <span className="text-sm text-[var(--text-muted)]">
          {selected.size} selected
        </span>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={() => onConfirm([...selected])}>
            Confirm Selection
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
