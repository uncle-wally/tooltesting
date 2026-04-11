import { createClient } from '@/lib/supabase/server'
import { ClientTable } from './_components/ClientTable'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data: clients } = await supabase
    .from('clients')
    .select('*')
    .order('name')

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Clients</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {clients?.length ?? 0} client{clients?.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/clients/new">
          <Button variant="primary" size="md">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            New Client
          </Button>
        </Link>
      </div>
      <ClientTable clients={clients ?? []} />
    </div>
  )
}
