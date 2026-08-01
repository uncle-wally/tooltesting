import { createClient } from '@/lib/supabase/server'
import { PerformanceDashboard } from './_components/PerformanceDashboard'

export default async function PerformancePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: records }, { data: client }] = await Promise.all([
    supabase
      .from('performance_records')
      .select('*')
      .eq('client_id', id)
      .order('date_start', { ascending: false }),
    supabase
      .from('clients')
      .select('name, meta_ad_account_id')
      .eq('id', id)
      .single(),
  ])

  return (
    <PerformanceDashboard
      clientId={id}
      clientName={client?.name ?? ''}
      hasMetaAccount={!!client?.meta_ad_account_id}
      records={records ?? []}
    />
  )
}
