'use client'

import { Badge } from '@/components/ui/Badge'
import { copyToClipboard, buildDriveUrl } from '@/lib/utils'
import type { Asset } from '@/types'
import toast from 'react-hot-toast'

interface ImageCardProps {
  asset: Asset
  selectable?: boolean
  selected?: boolean
  onSelect?: () => void
}

export function ImageCard({ asset, selectable, selected, onSelect }: ImageCardProps) {
  async function handleCopy() {
    const url = asset.drive_url ?? buildDriveUrl(asset.drive_file_id)
    await copyToClipboard(url)
    toast.success('Drive link copied')
  }

  return (
    <div
      className={`rounded-xl border bg-[var(--bg-surface)] overflow-hidden group transition-all ${
        selected
          ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
          : 'border-[var(--border)] hover:border-[var(--border-strong)]'
      } ${selectable ? 'cursor-pointer' : ''}`}
      onClick={selectable ? onSelect : undefined}
    >
      {/* Thumbnail */}
      <div className="aspect-video bg-[var(--bg-elevated)] flex items-center justify-center relative">
        {asset.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset.thumbnail_url}
            alt={asset.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg width="24" height="24" viewBox="0 0 16 16" fill="none" className="text-[var(--text-muted)]">
            <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
            <circle cx="5.5" cy="5.5" r="1" fill="currentColor"/>
            <path d="M1 10l4-3 3 2.5 2-1.5 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
        )}
        {/* Overlay actions */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); handleCopy() }}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] font-medium hover:bg-[var(--bg-elevated)] transition-colors"
          >
            Copy Link
          </button>
          <a
            href={asset.drive_url ?? buildDriveUrl(asset.drive_file_id)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] font-medium hover:bg-[var(--bg-elevated)] transition-colors"
          >
            Open ↗
          </a>
        </div>
        {selected && (
          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[var(--accent)] flex items-center justify-center">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-2">
        <p className="text-xs font-medium text-[var(--text-primary)] truncate">{asset.name}</p>
        {asset.tags.length > 0 && (
          <div className="flex gap-1 mt-1.5 flex-wrap">
            {asset.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} className="text-xs">{tag}</Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
