'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { AssetPicker } from './AssetPicker'
import { AD_FORMAT_LABELS } from '@/types'
import type { Brief, Asset, Profile } from '@/types'
import toast from 'react-hot-toast'

interface BriefFormProps {
  clientId: string
  brief?: Brief
  assets: Asset[]
  profiles: Array<Pick<Profile, 'id' | 'full_name' | 'role'>>
  linkedAssetIds?: string[]
}

const STATUSES = ['draft', 'in_review', 'approved', 'in_production', 'live'] as const

export function BriefForm({ clientId, brief, assets, profiles, linkedAssetIds = [] }: BriefFormProps) {
  const router = useRouter()
  const isEdit = !!brief

  const [form, setForm] = useState({
    title: brief?.title ?? '',
    objective: brief?.objective ?? '',
    target_audience: brief?.target_audience ?? '',
    hook_ideas: brief?.hook_ideas ?? '',
    body_copy: brief?.body_copy ?? '',
    cta: brief?.cta ?? '',
    ad_format: brief?.ad_format ?? '',
    status: brief?.status ?? 'draft',
    assigned_to: brief?.assigned_to ?? '',
    due_date: brief?.due_date ?? '',
  })
  const [selectedAssets, setSelectedAssets] = useState<string[]>(linkedAssetIds)
  const [showPicker, setShowPicker] = useState(false)
  const [saving, setSaving] = useState(false)

  function set(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })) }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const payload = {
      client_id: clientId,
      title: form.title,
      objective: form.objective || null,
      target_audience: form.target_audience || null,
      hook_ideas: form.hook_ideas || null,
      body_copy: form.body_copy || null,
      cta: form.cta || null,
      ad_format: (form.ad_format as Brief['ad_format']) || null,
      status: form.status as Brief['status'],
      assigned_to: form.assigned_to || null,
      due_date: form.due_date || null,
    }

    let briefId = brief?.id

    if (isEdit && briefId) {
      const { error } = await supabase.from('briefs').update(payload).eq('id', briefId)
      if (error) { toast.error(error.message); setSaving(false); return }
    } else {
      const { data, error } = await supabase
        .from('briefs')
        .insert({ ...payload, created_by: user?.id })
        .select()
        .single()
      if (error) { toast.error(error.message); setSaving(false); return }
      briefId = data.id
    }

    // Sync linked assets
    if (briefId) {
      await supabase.from('brief_assets').delete().eq('brief_id', briefId)
      if (selectedAssets.length > 0) {
        await supabase.from('brief_assets').insert(
          selectedAssets.map((assetId, i) => ({
            brief_id: briefId!,
            asset_id: assetId,
            sort_order: i,
          }))
        )
      }

      // Create version snapshot
      await fetch(`/api/briefs/${briefId}/snapshot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    }

    toast.success(isEdit ? 'Brief saved' : 'Brief created')
    router.push(`/clients/${clientId}/briefs/${briefId}`)
    router.refresh()
    setSaving(false)
  }

  const inputClass = 'w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors'
  const labelClass = 'block text-sm font-medium text-[var(--text-secondary)] mb-1.5'
  const areaClass = `${inputClass} resize-none`

  return (
    <>
      <form onSubmit={handleSave} className="space-y-5">
        {/* Title */}
        <div>
          <label className={labelClass}>Brief Title *</label>
          <input required className={inputClass} placeholder="Q3 Roofing Lead Gen" value={form.title} onChange={(e) => set('title', e.target.value)} />
        </div>

        {/* Objective */}
        <div>
          <label className={labelClass}>Objective</label>
          <textarea className={areaClass} rows={2} placeholder="Drive form fills for new roofing estimates in the metro area…" value={form.objective} onChange={(e) => set('objective', e.target.value)} />
        </div>

        {/* Target audience */}
        <div>
          <label className={labelClass}>Target Audience</label>
          <textarea className={areaClass} rows={2} placeholder="Homeowners 35-65, own single family home, interested in home improvement…" value={form.target_audience} onChange={(e) => set('target_audience', e.target.value)} />
        </div>

        {/* Hook / headline ideas */}
        <div>
          <label className={labelClass}>Hook / Headline Ideas</label>
          <textarea className={areaClass} rows={3} placeholder="Hook 1: Is your roof ready for storm season?&#10;Hook 2: Most homeowners don't realize their roof is leaking until it's too late." value={form.hook_ideas} onChange={(e) => set('hook_ideas', e.target.value)} />
        </div>

        {/* Body copy */}
        <div>
          <label className={labelClass}>Body Copy Options</label>
          <textarea className={areaClass} rows={4} placeholder="Option A: We've helped 500+ homeowners in [city]…" value={form.body_copy} onChange={(e) => set('body_copy', e.target.value)} />
        </div>

        {/* CTA */}
        <div>
          <label className={labelClass}>Call to Action</label>
          <input className={inputClass} placeholder="Get a Free Estimate" value={form.cta} onChange={(e) => set('cta', e.target.value)} />
        </div>

        {/* Format + Status row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Ad Format</label>
            <select className={inputClass} value={form.ad_format} onChange={(e) => set('ad_format', e.target.value)}>
              <option value="">Select format…</option>
              {Object.entries(AD_FORMAT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select className={inputClass} value={form.status} onChange={(e) => set('status', e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Assignee + Due date row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Assigned To</label>
            <select className={inputClass} value={form.assigned_to} onChange={(e) => set('assigned_to', e.target.value)}>
              <option value="">Unassigned</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>{p.full_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Due Date</label>
            <input type="date" className={inputClass} value={form.due_date} onChange={(e) => set('due_date', e.target.value)} />
          </div>
        </div>

        {/* Linked Assets */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className={labelClass} style={{ marginBottom: 0 }}>Linked Assets</label>
            <Button type="button" size="sm" variant="ghost" onClick={() => setShowPicker(true)}>
              Browse Assets
            </Button>
          </div>
          {selectedAssets.length === 0 ? (
            <div className="px-3 py-4 rounded-lg border border-dashed border-[var(--border)] text-center">
              <p className="text-sm text-[var(--text-muted)]">No assets linked. Click &ldquo;Browse Assets&rdquo; to attach clips or images.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {selectedAssets.map((assetId) => {
                const asset = assets.find((a) => a.id === assetId)
                if (!asset) return null
                return (
                  <div key={assetId} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[var(--text-muted)] uppercase">{asset.type}</span>
                      <span className="text-sm text-[var(--text-primary)]">{asset.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedAssets((s) => s.filter((id) => id !== assetId))}
                      className="text-[var(--text-muted)] hover:text-red-400 text-xs transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2 border-t border-[var(--border)]">
          <Button type="submit" variant="primary" loading={saving}>
            {isEdit ? 'Save Changes' : 'Create Brief'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>

      {showPicker && (
        <AssetPicker
          assets={assets}
          selected={selectedAssets}
          onConfirm={(ids) => { setSelectedAssets(ids); setShowPicker(false) }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </>
  )
}
