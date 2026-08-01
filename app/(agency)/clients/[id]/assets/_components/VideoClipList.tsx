'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatSeconds, copyToClipboard, buildDriveUrl } from '@/lib/utils'
import type { VideoClip } from '@/types'
import toast from 'react-hot-toast'

interface VideoClipListProps {
  assetId: string
  initialClips: VideoClip[]
  driveFileId: string
}

interface ClipForm {
  label: string
  start_time_s: string
  end_time_s: string
  notes: string
  tags: string
}

const emptyForm: ClipForm = { label: '', start_time_s: '', end_time_s: '', notes: '', tags: '' }

export function VideoClipList({ assetId, initialClips, driveFileId }: VideoClipListProps) {
  const [clips, setClips] = useState(initialClips)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState<ClipForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  function setField(k: keyof ClipForm, v: string) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  async function handleAddClip(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('video_clips')
      .insert({
        asset_id: assetId,
        label: form.label,
        start_time_s: parseInt(form.start_time_s) || 0,
        end_time_s: parseInt(form.end_time_s) || 0,
        notes: form.notes || null,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      })
      .select()
      .single()

    if (error) {
      toast.error(error.message)
    } else {
      setClips((c) => [...c, data])
      setForm(emptyForm)
      setAdding(false)
      toast.success('Clip added')
    }
    setSaving(false)
  }

  async function handleDeleteClip(clipId: string) {
    const supabase = createClient()
    const { error } = await supabase.from('video_clips').delete().eq('id', clipId)
    if (error) {
      toast.error(error.message)
    } else {
      setClips((c) => c.filter((cl) => cl.id !== clipId))
    }
  }

  const inputClass = 'px-2.5 py-1.5 text-sm rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors'

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Clips</h4>
        <Button size="sm" variant="ghost" onClick={() => setAdding(!adding)}>
          {adding ? 'Cancel' : '+ Add Clip'}
        </Button>
      </div>

      {/* Clips list */}
      {clips.length > 0 && (
        <div className="space-y-2">
          {clips.map((clip) => (
            <div key={clip.id} className="flex items-start justify-between p-3 rounded-lg bg-[var(--bg-elevated)] group">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-[var(--text-primary)]">{clip.label}</span>
                  <span className="text-xs text-[var(--text-muted)] font-mono">
                    {formatSeconds(clip.start_time_s)} – {formatSeconds(clip.end_time_s)}
                  </span>
                </div>
                {clip.notes && (
                  <p className="text-xs text-[var(--text-muted)] mt-1">{clip.notes}</p>
                )}
                {clip.tags.length > 0 && (
                  <div className="flex gap-1 mt-1.5 flex-wrap">
                    {clip.tags.map((tag) => (
                      <Badge key={tag} className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0 ml-3">
                <button
                  onClick={async () => {
                    const url = `${buildDriveUrl(driveFileId)}?t=${clip.start_time_s}`
                    await copyToClipboard(url)
                    toast.success('Clip link copied')
                  }}
                  title="Copy clip link"
                  className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors opacity-0 group-hover:opacity-100"
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M6 10.5l4-5M4.5 7l-2.5 2.5a3.536 3.536 0 000 5 3.536 3.536 0 005 0L9.5 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    <path d="M6.5 4l2.5-2.5a3.536 3.536 0 015 0 3.536 3.536 0 010 5L11.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
                <button
                  onClick={() => handleDeleteClip(clip.id)}
                  title="Delete clip"
                  className="p-1 rounded text-[var(--text-muted)] hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M3 4h10M6 4V2h4v2M5 4l.5 9h5L11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add clip form */}
      {adding && (
        <form onSubmit={handleAddClip} className="space-y-3 p-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
          <input
            required
            className={`${inputClass} w-full`}
            placeholder="Clip label (e.g. Homeowner testimonial)"
            value={form.label}
            onChange={(e) => setField('label', e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              className={inputClass}
              placeholder="Start (seconds)"
              value={form.start_time_s}
              onChange={(e) => setField('start_time_s', e.target.value)}
              min={0}
            />
            <input
              type="number"
              className={inputClass}
              placeholder="End (seconds)"
              value={form.end_time_s}
              onChange={(e) => setField('end_time_s', e.target.value)}
              min={0}
            />
          </div>
          <input
            className={`${inputClass} w-full`}
            placeholder="Tags (comma-separated)"
            value={form.tags}
            onChange={(e) => setField('tags', e.target.value)}
          />
          <textarea
            className={`${inputClass} w-full resize-none`}
            placeholder="Notes (optional)"
            rows={2}
            value={form.notes}
            onChange={(e) => setField('notes', e.target.value)}
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" variant="primary" loading={saving}>Add Clip</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button>
          </div>
        </form>
      )}

      {clips.length === 0 && !adding && (
        <p className="text-xs text-[var(--text-muted)] text-center py-3">
          No clips yet. Add timestamped segments from this video.
        </p>
      )}
    </div>
  )
}
