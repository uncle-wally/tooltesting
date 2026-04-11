'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { INDUSTRIES } from '@/types'
import toast from 'react-hot-toast'

export default function NewClientPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    industry: '',
    drive_folder_id: '',
    meta_ad_account_id: '',
    status: 'active' as const,
  })

  function set(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    setLoading(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data, error } = await supabase
      .from('clients')
      .insert({
        name: form.name,
        industry: form.industry || null,
        drive_folder_id: form.drive_folder_id || null,
        meta_ad_account_id: form.meta_ad_account_id || null,
        status: form.status,
        created_by: user?.id,
      })
      .select()
      .single()

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Client created')
      router.push(`/clients/${data.id}`)
    }
    setLoading(false)
  }

  const inputClass = 'w-full px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors text-sm'
  const labelClass = 'block text-sm font-medium text-[var(--text-secondary)] mb-1.5'

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">New Client</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">Create a new client workspace</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className={labelClass}>Client Name *</label>
          <input
            required
            type="text"
            placeholder="Acme Roofing"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Industry</label>
          <select
            value={form.industry}
            onChange={(e) => set('industry', e.target.value)}
            className={inputClass}
          >
            <option value="">Select industry…</option>
            {INDUSTRIES.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Google Drive Folder ID</label>
          <input
            type="text"
            placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
            value={form.drive_folder_id}
            onChange={(e) => set('drive_folder_id', e.target.value)}
            className={inputClass}
          />
          <p className="text-xs text-[var(--text-muted)] mt-1">
            The ID from the Google Drive folder URL for this client&apos;s raw content.
          </p>
        </div>

        <div>
          <label className={labelClass}>Meta Ad Account ID</label>
          <input
            type="text"
            placeholder="act_1234567890"
            value={form.meta_ad_account_id}
            onChange={(e) => set('meta_ad_account_id', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Status</label>
          <select
            value={form.status}
            onChange={(e) => set('status', e.target.value)}
            className={inputClass}
          >
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button type="submit" variant="primary" loading={loading}>
            Create Client
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
