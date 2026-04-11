import { createClient } from '@/lib/supabase/server'
import { ContentOrganizer } from './_components/ContentOrganizer'

export default async function OrganizePage() {
  const supabase = await createClient()

  const [{ data: assets }, { data: clients }, { data: profiles }] = await Promise.all([
    supabase
      .from('assets')
      .select('*, client:client_id(id, name)')
      .order('created_at', { ascending: false }),
    supabase.from('clients').select('id, name').eq('status', 'active').order('name'),
    supabase.from('profiles').select('id, full_name, role').order('full_name'),
  ])

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Content Organizer</h2>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">
          Stage assets from any client and spin up a brief in one step
        </p>
      </div>
      <ContentOrganizer
        assets={assets ?? []}
        clients={clients ?? []}
        profiles={profiles ?? []}
      />
    </div>
  )
}
