'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { VideoClipList } from './VideoClipList'
import { copyToClipboard, buildDriveUrl, formatDate } from '@/lib/utils'
import type { Asset, VideoClip } from '@/types'
import toast from 'react-hot-toast'

interface VideoCardProps {
  asset: Asset
  clips: VideoClip[]
}

export function VideoCard({ asset, clips }: VideoCardProps) {
  const [expanded, setExpanded] = useState(false)

  async function handleCopyLink() {
    const url = asset.drive_url ?? buildDriveUrl(asset.drive_file_id)
    await copyToClipboard(url)
    toast.success('Drive link copied')
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Video icon */}
          <div className="w-9 h-9 rounded-lg bg-[var(--bg-elevated)] flex items-center justify-center shrink-0 text-[var(--text-muted)]">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="1" y="2" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M11 6l4-2.5v7L11 8" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[var(--text-primary)] truncate">{asset.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-[var(--text-muted)]">{formatDate(asset.created_at)}</span>
              {clips.length > 0 && (
                <span className="text-xs text-[var(--text-muted)]">· {clips.length} clip{clips.length !== 1 ? 's' : ''}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {asset.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} className="hidden md:inline-flex">{tag}</Badge>
          ))}
          <button
            onClick={handleCopyLink}
            title="Copy Drive link"
            className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M6 10.5l4-5M4.5 7l-2.5 2.5a3.536 3.536 0 000 5 3.536 3.536 0 005 0L9.5 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M6.5 4l2.5-2.5a3.536 3.536 0 015 0 3.536 3.536 0 010 5L11.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            title={expanded ? 'Collapse' : 'Expand clips'}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              className={expanded ? 'rotate-180' : ''}
              style={{ transition: 'transform 0.15s' }}
            >
              <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[var(--border)]">
          <VideoClipList assetId={asset.id} initialClips={clips} driveFileId={asset.drive_file_id} />
        </div>
      )}
    </div>
  )
}
