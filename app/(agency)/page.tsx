import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { BRIEF_STATUS_LABELS, BRIEF_STATUS_COLORS } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()

  const [
    { count: clientCount },
    { count: activeBriefCount },
    { count: assetCount },
    { data: recentBriefs },
    { data: recentClients },
  ] = await Promise.all([
    supabase.from('clients').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('briefs').select('id', { count: 'exact', head: true }).in('status', ['draft', 'in_review', 'approved', 'in_production']),
    supabase.from('assets').select('id', { count: 'exact', head: true }),
    supabase.from('briefs').select('*, client:client_id(name)').order('updated_at', { ascending: false }).limit(8),
    supabase.from('clients').select('*').eq('status', 'active').order('updated_at', { ascending: false }).limit(5),
  ])

  const statCards = [
    {
      label: 'Active Clients',
      value: clientCount ?? 0,
      href: '/clients',
      icon: (
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
          <circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M1 13c0-2.761 2.239-4 5-4s5 1.239 5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="12.5" cy="4.5" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M11 7.5c1.5 0 3 .9 3 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
    },
    {
      label: 'Open Briefs',
      value: activeBriefCount ?? 0,
      href: '/clients',
      icon: (
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
          <path d="M3 2h10a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M5 6h6M5 9h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
    },
    {
      label: 'Total Assets',
      value: assetCount ?? 0,
      href: '/clients',
      icon: (
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
          <circle cx="5.5" cy="5.5" r="1" fill="currentColor"/>
          <path d="M1 10l4-3 3 2.5 2-1.5 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        </svg>
      ),
    },
  ]

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Dashboard</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="p-5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] transition-colors group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)]">
                {card.icon}
              </div>
            </div>
            <p className="text-2xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              {card.value}
            </p>
            <p className="text-sm text-[var(--text-muted)] mt-1">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent briefs */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent Briefs</h2>
          </div>
          {recentBriefs && recentBriefs.length > 0 ? (
            <div className="rounded-xl border border-[var(--border)] divide-y divide-[var(--border)]">
              {recentBriefs.map((brief) => {
                const client = brief.client as { name: string } | null
                return (
                  <Link
                    key={brief.id}
                    href={`/clients/${brief.client_id}/briefs/${brief.id}`}
                    className="flex items-start justify-between px-4 py-3 hover:bg-[var(--bg-elevated)] transition-colors group"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                        {brief.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {client?.name ?? 'Unknown Client'} · {formatDate(brief.updated_at, 'MMM d')}
                      </p>
                    </div>
                    <span className={`ml-3 shrink-0 inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${BRIEF_STATUS_COLORS[brief.status]}`}>
                      {BRIEF_STATUS_LABELS[brief.status]}
                    </span>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border)] p-8 text-center">
              <p className="text-sm text-[var(--text-muted)]">No briefs yet. Create your first client to get started.</p>
              <Link href="/clients/new" className="mt-3 inline-block text-sm text-[var(--accent)] hover:underline">
                Add a client →
              </Link>
            </div>
          )}
        </div>

        {/* Active clients */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Active Clients</h2>
            <Link href="/clients" className="text-xs text-[var(--accent)] hover:underline">View all</Link>
          </div>
          {recentClients && recentClients.length > 0 ? (
            <div className="rounded-xl border border-[var(--border)] divide-y divide-[var(--border)]">
              {recentClients.map((client) => (
                <Link
                  key={client.id}
                  href={`/clients/${client.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-elevated)] transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-xs font-semibold text-[var(--text-muted)] shrink-0">
                    {client.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                      {client.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{client.industry ?? 'No industry'}</p>
                  </div>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="text-[var(--text-muted)] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border)] p-8 text-center">
              <p className="text-sm text-[var(--text-muted)]">No clients yet.</p>
              <Link href="/clients/new" className="mt-3 inline-block text-sm text-[var(--accent)] hover:underline">
                Add your first client →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
