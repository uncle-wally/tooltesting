'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { ImageCard } from './ImageCard'
import { copyToClipboard, buildDriveUrl } from '@/lib/utils'
import { EmptyState } from '@/components/ui/EmptyState'
import type { Asset, ImagePair } from '@/types'
import toast from 'react-hot-toast'

interface BeforeAfterGridProps {
  clientId: string
  images: Asset[]
  pairs: ImagePair[]
}

export function BeforeAfterGrid({ clientId, images, pairs: initialPairs }: BeforeAfterGridProps) {
  const [pairs, setPairs] = useState(initialPairs)
  const [creating, setCreating] = useState(false)
  const [beforeId, setBeforeId] = useState<string | null>(null)
  const [afterId, setAfterId] = useState<string | null>(null)
  const [label, setLabel] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleCreatePair() {
    if (!beforeId || !afterId) return
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { data, error } = await supabase
      .from('image_pairs')
      .insert({
        client_id: clientId,
        before_asset_id: beforeId,
        after_asset_id: afterId,
        label: label || null,
        created_by: user?.id,
      })
      .select('*, before_asset:before_asset_id(*), after_asset:after_asset_id(*)')
      .single()

    if (error) {
      toast.error(error.message)
    } else {
      setPairs((p) => [data, ...p])
      setCreating(false)
      setBeforeId(null)
      setAfterId(null)
      setLabel('')
      toast.success('Pair created')
    }
    setSaving(false)
  }

  async function handleDeletePair(pairId: string) {
    const supabase = createClient()
    const { error } = await supabase.from('image_pairs').delete().eq('id', pairId)
    if (error) {
      toast.error(error.message)
    } else {
      setPairs((p) => p.filter((pair) => pair.id !== pairId))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-[var(--text-secondary)]">Before/After Pairs</h3>
        <Button size="sm" variant={creating ? 'ghost' : 'primary'} onClick={() => setCreating(!creating)}>
          {creating ? 'Cancel' : '+ New Pair'}
        </Button>
      </div>

      {/* Create pair UI */}
      {creating && (
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 space-y-4">
          <input
            className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            placeholder="Pair label (e.g. Kitchen Remodel)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)] mb-2">BEFORE — select image</p>
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                {images.map((img) => (
                  <ImageCard
                    key={img.id}
                    asset={img}
                    selectable
                    selected={beforeId === img.id}
                    onSelect={() => setBeforeId(img.id === beforeId ? null : img.id)}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)] mb-2">AFTER — select image</p>
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                {images.map((img) => (
                  <ImageCard
                    key={img.id}
                    asset={img}
                    selectable
                    selected={afterId === img.id}
                    onSelect={() => setAfterId(img.id === afterId ? null : img.id)}
                  />
                ))}
              </div>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            loading={saving}
            disabled={!beforeId || !afterId}
            onClick={handleCreatePair}
          >
            Create Pair
          </Button>
        </div>
      )}

      {/* Pairs list */}
      {pairs.length === 0 ? (
        <EmptyState
          title="No before/after pairs"
          description="Create pairs by selecting a before and after image."
        />
      ) : (
        <div className="space-y-4">
          {pairs.map((pair) => (
            <div key={pair.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
              {pair.label && (
                <p className="text-sm font-medium text-[var(--text-primary)] mb-3">{pair.label}</p>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-[var(--text-muted)] mb-1.5 font-medium">BEFORE</p>
                  {pair.before_asset ? (
                    <div className="relative">
                      <ImageCard asset={pair.before_asset as Asset} />
                      <button
                        onClick={async () => {
                          const url = (pair.before_asset as Asset).drive_url ?? buildDriveUrl((pair.before_asset as Asset).drive_file_id)
                          await copyToClipboard(url)
                          toast.success('Drive link copied')
                        }}
                        className="mt-1.5 w-full py-1 text-xs text-center rounded-md bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                      >
                        Copy Link
                      </button>
                    </div>
                  ) : <div className="text-xs text-[var(--text-muted)]">—</div>}
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)] mb-1.5 font-medium">AFTER</p>
                  {pair.after_asset ? (
                    <div>
                      <ImageCard asset={pair.after_asset as Asset} />
                      <button
                        onClick={async () => {
                          const url = (pair.after_asset as Asset).drive_url ?? buildDriveUrl((pair.after_asset as Asset).drive_file_id)
                          await copyToClipboard(url)
                          toast.success('Drive link copied')
                        }}
                        className="mt-1.5 w-full py-1 text-xs text-center rounded-md bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                      >
                        Copy Link
                      </button>
                    </div>
                  ) : <div className="text-xs text-[var(--text-muted)]">—</div>}
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <Button size="sm" variant="danger" onClick={() => handleDeletePair(pair.id)}>
                  Delete Pair
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
