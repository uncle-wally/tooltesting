'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { VideoCard } from './VideoCard'
import { ImageCard } from './ImageCard'
import { AddVideoDialog } from './AddVideoDialog'
import { AddImageDialog } from './AddImageDialog'
import { BeforeAfterGrid } from './BeforeAfterPairEditor'
import { EmptyState } from '@/components/ui/EmptyState'
import type { Asset, ImagePair } from '@/types'

type Tab = 'videos' | 'images' | 'pairs'

interface AssetWithClips extends Asset {
  video_clips: Array<{
    id: string
    asset_id: string
    label: string
    start_time_s: number
    end_time_s: number
    notes: string | null
    tags: string[]
    created_at: string
  }>
}

interface AssetLibraryProps {
  clientId: string
  assets: AssetWithClips[]
  pairs: ImagePair[]
}

export function AssetLibrary({ clientId, assets, pairs }: AssetLibraryProps) {
  const [tab, setTab] = useState<Tab>('videos')
  const [search, setSearch] = useState('')
  const [showAddVideo, setShowAddVideo] = useState(false)
  const [showAddImage, setShowAddImage] = useState(false)

  const videos = assets.filter((a) => a.type === 'video')
  const images = assets.filter((a) => a.type === 'image')

  const filtered = (list: AssetWithClips[]) =>
    search.trim()
      ? list.filter(
          (a) =>
            a.name.toLowerCase().includes(search.toLowerCase()) ||
            a.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
        )
      : list

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'videos', label: 'Videos', count: videos.length },
    { id: 'images', label: 'Images', count: images.length },
    { id: 'pairs', label: 'Before/After', count: pairs.length },
  ]

  return (
    <div className="p-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-1 bg-[var(--bg-elevated)] rounded-lg p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                tab === t.id
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              )}
            >
              {t.label}
              <span className="ml-1.5 text-xs opacity-60">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search assets…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 text-sm rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] w-48 transition-colors"
          />
          {tab === 'videos' && (
            <Button variant="primary" size="sm" onClick={() => setShowAddVideo(true)}>
              + Add Video
            </Button>
          )}
          {tab === 'images' && (
            <Button variant="primary" size="sm" onClick={() => setShowAddImage(true)}>
              + Add Image
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {tab === 'videos' && (
        <div className="space-y-3">
          {filtered(videos).length === 0 ? (
            <EmptyState
              title="No videos"
              description="Add video assets linked from Google Drive"
              action={<Button variant="primary" size="sm" onClick={() => setShowAddVideo(true)}>Add Video</Button>}
            />
          ) : (
            filtered(videos).map((asset) => (
              <VideoCard key={asset.id} asset={asset} clips={asset.video_clips} />
            ))
          )}
        </div>
      )}

      {tab === 'images' && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered(images).length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                title="No images"
                description="Add image assets linked from Google Drive"
                action={<Button variant="primary" size="sm" onClick={() => setShowAddImage(true)}>Add Image</Button>}
              />
            </div>
          ) : (
            filtered(images).map((asset) => (
              <ImageCard key={asset.id} asset={asset} />
            ))
          )}
        </div>
      )}

      {tab === 'pairs' && (
        <BeforeAfterGrid clientId={clientId} images={images} pairs={pairs} />
      )}

      {showAddVideo && (
        <AddVideoDialog
          clientId={clientId}
          onClose={() => setShowAddVideo(false)}
        />
      )}
      {showAddImage && (
        <AddImageDialog
          clientId={clientId}
          onClose={() => setShowAddImage(false)}
        />
      )}
    </div>
  )
}
