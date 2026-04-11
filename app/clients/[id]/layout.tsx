import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ClientSubnav } from '@/components/layout/ClientSubnav'
import { Badge } from '@/components/ui/Badge'
import type { ClientStatus } from '@/types'

function statusVariant(status: ClientStatus) {
  return status === 'active' ? 'success' : status === 'paused' ? 'warning' : 'default'
}

export default async function ClientLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()

  if (!client) notFound()

  return (
    <div className="flex flex-col h-full">
      {/* Client header */}
      <div className="px-5 py-4 border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-xs font-semibold text-[var(--text-muted)] shrink-0">
            {client.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {client.name}
              </h1>
              <Badge variant={statusVariant(client.status as ClientStatus)} className="capitalize shrink-0">
                {client.status}
              </Badge>
            </div>
            {client.industry && (
              <p className="text-xs text-[var(--text-muted)]">{client.industry}</p>
            )}
          </div>
        </div>
      </div>
      {/* Subnav */}
      <ClientSubnav clientId={id} />
      {/* Page content */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  )
}
