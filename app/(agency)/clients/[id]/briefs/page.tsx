import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { BriefTable } from './_components/BriefTable'

export default async function BriefsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: briefs } = await supabase
    .from('briefs')
    .select('*')
    .eq('client_id', id)
    .order('updated_at', { ascending: false })

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Creative Briefs</h2>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {briefs?.length ?? 0} brief{briefs?.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href={`/clients/${id}/briefs/new`}>
          <Button variant="primary" size="md">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            New Brief
          </Button>
        </Link>
      </div>
      <BriefTable briefs={briefs ?? []} clientId={id} />
    </div>
  )
}
