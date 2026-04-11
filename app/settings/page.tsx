import { createClient } from '@/lib/supabase/server'
import { TeamTable } from './_components/TeamTable'
import { ApiKeySettings } from './_components/ApiKeySettings'

export default async function SettingsPage() {
  const supabase = await createClient()

  const [{ data: profiles }, { data: apiKeys }] = await Promise.all([
    supabase.from('profiles').select('*').order('full_name'),
    supabase.from('api_keys').select('id, name, key_type, created_at').order('created_at'),
  ])

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Settings</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">Manage your team and integrations</p>
      </div>

      {/* Team */}
      <section>
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Team Members</h2>
        <TeamTable profiles={profiles ?? []} />
      </section>

      {/* API Keys */}
      <section>
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">API Integrations</h2>
        <ApiKeySettings apiKeys={apiKeys ?? []} />
      </section>
    </div>
  )
}
