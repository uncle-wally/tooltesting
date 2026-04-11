'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { AD_FORMAT_LABELS } from '@/types'
import type { Asset, Brief, Profile } from '@/types'
import toast from 'react-hot-toast'

type AssetWithClient = Asset & { client: { id: string; name: string } | null }

interface QuickBriefDialogProps {
  clientId: string
  selectedAssets: AssetWithClient[]
  profiles: Pick<Profile, 'id' | 'full_name' | 'role'>[]
  onClose: () => void
}

export function QuickBriefDialog({
  clientId,
  selectedAssets,
  profiles,
  onClose,
}: QuickBriefDialogProps) {
  const router = useRouter()
  const clientName = selectedAssets[0]?.client?.name ?? 'Unknown client'

  const [form, setForm] = useState({
    title: '',
    objective: '',
    ad_format: '',
    assigned_to: '',
    due_date: '',
  })
  const [localAssetIds, setLocalAssetIds] = useState<string[]>(
    selectedAssets.map((a) => a.id)
  )
  const [saving, setSaving] = useState(false)

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  function removeAsset(id: string) {
    setLocalAssetIds((prev) => prev.filter((i) => i !== id))
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const payload = {
      client_id: clientId,
      title: form.title,
      objective: form.objective || null,
      ad_format: (form.ad_format as Brief['ad_format']) || null,
      status: 'draft' as const,
      assigned_to: form.assigned_to || null,
      due_date: form.due_date || null,
      created_by: user?.id,
    }

    const { data, error } = await supabase
      .from('briefs')
      .insert(payload)
      .select()
      .single()

    if (error) {
      toast.error(error.message)
      setSaving(false)
      return
    }

    const briefId = data.id

    if (localAssetIds.length > 0) {
      await supabase.from('brief_assets').insert(
        localAssetIds.map((assetId, i) => ({
          brief_id: briefId,
          asset_id: assetId,
          sort_order: i,
        }))
      )
    }

    await fetch(`/api/briefs/${briefId}/snapshot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    toast.success('Brief created')
    router.push(`/clients/${clientId}/briefs/${briefId}`)
    setSaving(false)
  }

  const inputClass =
    'w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors'
  const labelClass = 'block text-sm font-medium text-[var(--text-secondary)] mb-1.5'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="relative w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Create Brief</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{clientName}</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleCreate} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className={labelClass}>Brief Title *</label>
            <input
              required
              autoFocus
              className={inputClass}
              placeholder="Q3 Roofing Lead Gen"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
            />
          </div>

          {/* Objective */}
          <div>
            <label className={labelClass}>Objective</label>
            <textarea
              className={`${inputClass} resize-none`}
              rows={2}
              placeholder="Drive form fills for new estimates in the metro area…"
              value={form.objective}
              onChange={(e) => set('objective', e.target.value)}
            />
          </div>

          {/* Format + Assignee */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Ad Format</label>
              <select
                className={inputClass}
                value={form.ad_format}
                onChange={(e) => set('ad_format', e.target.value)}
              >
                <option value="">Select format…</option>
                {Object.entries(AD_FORMAT_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Assigned To</label>
              <select
                className={inputClass}
                value={form.assigned_to}
                onChange={(e) => set('assigned_to', e.target.value)}
              >
                <option value="">Unassigned</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>{p.full_name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Due date */}
          <div>
            <label className={labelClass}>Due Date</label>
            <input
              type="date"
              className={inputClass}
              value={form.due_date}
              onChange={(e) => set('due_date', e.target.value)}
            />
          </div>

          {/* Linked assets */}
          <div>
            <label className={labelClass}>
              Linked Assets ({localAssetIds.length})
            </label>
            {localAssetIds.length === 0 ? (
              <div className="px-3 py-3 rounded-lg border border-dashed border-[var(--border)] text-center">
                <p className="text-xs text-[var(--text-muted)]">
                  No assets linked — brief will be created without assets.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {selectedAssets
                  .filter((a) => localAssetIds.includes(a.id))
                  .map((asset) => (
                    <div
                      key={asset.id}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs text-[var(--text-muted)] uppercase shrink-0">
                          {asset.type}
                        </span>
                        <span className="text-sm text-[var(--text-primary)] truncate">
                          {asset.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAsset(asset.id)}
                        className="text-xs text-[var(--text-muted)] hover:text-red-400 transition-colors shrink-0 ml-2"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2 border-t border-[var(--border)]">
            <Button type="submit" variant="primary" loading={saving}>
              Create Brief
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
