'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { buildDriveUrl } from '@/lib/utils'
import toast from 'react-hot-toast'

interface AddVideoDialogProps {
  clientId: string
  onClose: () => void
}

export function AddVideoDialog({ clientId, onClose }: AddVideoDialogProps) {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', drive_file_id: '', tags: '' })
  const [saving, setSaving] = useState(false)

  function set(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.drive_file_id.trim()) return
    setSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { error } = await supabase.from('assets').insert({
      client_id: clientId,
      type: 'video',
      name: form.name || form.drive_file_id,
      drive_file_id: form.drive_file_id.trim(),
      drive_url: buildDriveUrl(form.drive_file_id.trim()),
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      created_by: user?.id,
    })

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Video asset added')
      router.refresh()
      onClose()
    }
    setSaving(false)
  }

  const inputClass = 'w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors'

  return (
    <Dialog open title="Add Video Asset" description="Link a Google Drive video file to this client." onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Asset Name</label>
          <input className={inputClass} placeholder="Kitchen reveal walkthrough" value={form.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Google Drive File ID *</label>
          <input required className={inputClass} placeholder="1BxiMVs0XRA5nFMdKv..." value={form.drive_file_id} onChange={(e) => set('drive_file_id', e.target.value)} />
          <p className="text-xs text-[var(--text-muted)] mt-1">The ID from the Google Drive file URL.</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Tags</label>
          <input className={inputClass} placeholder="testimonial, before-reveal, hook" value={form.tags} onChange={(e) => set('tags', e.target.value)} />
        </div>
        <div className="flex gap-3 pt-1">
          <Button type="submit" variant="primary" loading={saving}>Add Video</Button>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Dialog>
  )
}
