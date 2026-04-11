import { createClient } from '@/lib/supabase/server'
import { BriefForm } from '../_components/BriefForm'

export default async function NewBriefPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: assets } = await supabase
    .from('assets')
    .select('*')
    .eq('client_id', id)
    .order('name')

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .order('full_name')

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">New Brief</h2>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">Plan a new ad creative campaign</p>
      </div>
      <BriefForm
        clientId={id}
        assets={assets ?? []}
        profiles={profiles ?? []}
      />
    </div>
  )
}
