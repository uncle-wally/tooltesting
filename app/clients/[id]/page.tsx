import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { BRIEF_STATUS_LABELS } from '@/types'

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: client }, { data: briefs, count: briefCount }, { data: assets, count: assetCount }] = await Promise.all([
    supabase.from('clients').select('*').eq('id', id).single(),
    supabase.from('briefs').select('*', { count: 'exact' }).eq('client_id', id).order('updated_at', { ascending: false }).limit(5),
    supabase.from('assets').select('id', { count: 'exact' }).eq('client_id', id),
  ])

  if (!client) notFound()

  const statCards = [
    { label: 'Total Briefs', value: briefCount ?? 0, href: `/clients/${id}/briefs` },
    { label: 'Assets', value: assetCount ?? 0, href: `/clients/${id}/assets` },
  ]

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] transition-colors group"
          >
            <p className="text-2xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              {card.value}
            </p>
            <p className="text-sm text-[var(--text-muted)] mt-1">{card.label}</p>
          </Link>
        ))}
      </div>

      {/* Config */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] divide-y divide-[var(--border)]">
        <div className="px-4 py-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-[var(--text-primary)]">Configuration</h2>
          <Link href={`/clients/${id}/edit`} className="text-xs text-[var(--accent)] hover:underline">Edit</Link>
        </div>
        {[
          { label: 'Industry', value: client.industry ?? '—' },
          { label: 'Google Drive Folder ID', value: client.drive_folder_id ?? 'Not connected' },
          { label: 'Meta Ad Account', value: client.meta_ad_account_id ?? 'Not connected' },
          { label: 'Created', value: formatDate(client.created_at) },
        ].map(({ label, value }) => (
          <div key={label} className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-[var(--text-muted)]">{label}</span>
            <span className="text-sm text-[var(--text-secondary)]">{value}</span>
          </div>
        ))}
      </div>

      {/* Recent briefs */}
      {briefs && briefs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-[var(--text-primary)]">Recent Briefs</h2>
            <Link href={`/clients/${id}/briefs`} className="text-xs text-[var(--accent)] hover:underline">
              View all
            </Link>
          </div>
          <div className="rounded-xl border border-[var(--border)] divide-y divide-[var(--border)]">
            {briefs.map((brief) => (
              <Link
                key={brief.id}
                href={`/clients/${id}/briefs/${brief.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-[var(--bg-elevated)] transition-colors group"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {brief.title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Updated {formatDate(brief.updated_at)}
                  </p>
                </div>
                <span className="text-xs text-[var(--text-muted)] capitalize">
                  {BRIEF_STATUS_LABELS[brief.status]}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
