'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface ApiKeyRecord {
  id: string
  name: string
  key_type: string
  created_at: string
}

interface ApiKeySettingsProps {
  apiKeys: ApiKeyRecord[]
}

export function ApiKeySettings({ apiKeys: initialKeys }: ApiKeySettingsProps) {
  const [keys, setKeys] = useState(initialKeys)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: 'Meta API Token', value: '' })
  const [saving, setSaving] = useState(false)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!form.value.trim()) return
    setSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data, error } = await supabase
      .from('api_keys')
      .insert({
        name: form.name,
        key_type: 'meta_api_token',
        value: form.value.trim(),
        created_by: user?.id,
      })
      .select('id, name, key_type, created_at')
      .single()

    if (error) {
      toast.error(error.message)
    } else {
      setKeys((k) => [...k, data])
      setAdding(false)
      setForm({ name: 'Meta API Token', value: '' })
      toast.success('API key saved')
    }
    setSaving(false)
  }

  async function handleDelete(keyId: string) {
    const supabase = createClient()
    const { error } = await supabase.from('api_keys').delete().eq('id', keyId)
    if (error) {
      toast.error(error.message)
    } else {
      setKeys((k) => k.filter((key) => key.id !== keyId))
      toast.success('Key removed')
    }
  }

  const inputClass = 'w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors'

  return (
    <div className="space-y-4">
      {/* Existing keys */}
      {keys.length > 0 ? (
        <div className="rounded-xl border border-[var(--border)] divide-y divide-[var(--border)]">
          {keys.map((key) => (
            <div key={key.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{key.name}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {key.key_type} · Added {formatDate(key.created_at)}
                </p>
              </div>
              <Button size="sm" variant="danger" onClick={() => handleDelete(key.id)}>
                Remove
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[var(--text-muted)]">No API keys configured.</p>
      )}

      {/* Add key form */}
      {adding ? (
        <form onSubmit={handleAdd} className="space-y-3 p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Name</label>
            <input className={inputClass} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Meta API Access Token *</label>
            <input
              required
              type="password"
              className={inputClass}
              placeholder="EAAGm..."
              value={form.value}
              onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
            />
            <p className="text-xs text-[var(--text-muted)] mt-1">
              A long-lived User Access Token or System User Token with <code>ads_read</code> permission.
            </p>
          </div>
          <div className="flex gap-3">
            <Button type="submit" variant="primary" size="sm" loading={saving}>Save Token</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
          + Add Meta API Token
        </Button>
      )}

      <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
        <p className="text-xs font-medium text-[var(--text-secondary)] mb-1">Integration Setup</p>
        <ul className="text-xs text-[var(--text-muted)] space-y-1">
          <li>1. Create a Meta App at developers.facebook.com</li>
          <li>2. Add the Marketing API product</li>
          <li>3. Generate a long-lived User or System User token with <code className="text-[var(--accent)]">ads_read</code></li>
          <li>4. Paste the token above, then set a Meta Ad Account ID on each client</li>
        </ul>
      </div>
    </div>
  )
}
