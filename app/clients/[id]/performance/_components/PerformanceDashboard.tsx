'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { MetricsCharts } from './MetricsCharts'
import { VideoEngagementTable } from './VideoEngagementTable'
import { CsvImportDialog } from './CsvImportDialog'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/utils'
import type { PerformanceRecord } from '@/types'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

interface PerformanceDashboardProps {
  clientId: string
  clientName: string
  hasMetaAccount: boolean
  records: PerformanceRecord[]
}

export function PerformanceDashboard({ clientId, clientName, hasMetaAccount, records }: PerformanceDashboardProps) {
  const router = useRouter()
  const [showImport, setShowImport] = useState(false)
  const [syncing, setSyncing] = useState(false)

  async function handleMetaSync() {
    setSyncing(true)
    const res = await fetch('/api/meta/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId, datePreset: 'last_30d' }),
    })
    const data = await res.json()
    if (data.error) {
      toast.error(data.error)
    } else {
      toast.success(`Synced ${data.inserted} records from Meta`)
      router.refresh()
    }
    setSyncing(false)
  }

  // Aggregate totals
  const totals = records.reduce(
    (acc, r) => ({
      spend: acc.spend + r.spend,
      impressions: acc.impressions + r.impressions,
      clicks: acc.clicks + r.clicks,
      conversions: acc.conversions + r.conversions,
      video_views: acc.video_views + r.video_views,
      thruplay_watched: acc.thruplay_watched + r.thruplay_watched,
    }),
    { spend: 0, impressions: 0, clicks: 0, conversions: 0, video_views: 0, thruplay_watched: 0 }
  )

  const avgCtr = totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0
  const avgCpm = totals.impressions > 0 ? (totals.spend / totals.impressions) * 1000 : 0
  const thumbstopRate = totals.impressions > 0 ? (totals.video_views / totals.impressions) * 100 : 0
  const holdRate = totals.video_views > 0 ? (totals.thruplay_watched / totals.video_views) * 100 : 0

  const kpiCards = [
    { label: 'Total Spend', value: formatCurrency(totals.spend) },
    { label: 'Impressions', value: formatNumber(totals.impressions) },
    { label: 'Clicks', value: formatNumber(totals.clicks) },
    { label: 'CTR', value: formatPercent(avgCtr) },
    { label: 'CPM', value: formatCurrency(avgCpm) },
    { label: 'Conversions', value: formatNumber(totals.conversions) },
    { label: 'Thumbstop Rate', value: formatPercent(thumbstopRate), help: '3-sec views / impressions' },
    { label: 'Hold Rate', value: formatPercent(holdRate), help: 'ThruPlays / 3-sec views' },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Performance</h2>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {records.length} record{records.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasMetaAccount && (
            <Button size="sm" variant="secondary" loading={syncing} onClick={handleMetaSync}>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path d="M14 8A6 6 0 112 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M14 8V4h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Sync from Meta
            </Button>
          )}
          <Button size="sm" variant="primary" onClick={() => setShowImport(true)}>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M8 2v9M5 8l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 13h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            Import CSV
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpiCards.map((card) => (
          <div key={card.label} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
            <p className="text-xs text-[var(--text-muted)] mb-1" title={card.help}>{card.label}</p>
            <p className="text-xl font-bold text-[var(--text-primary)]">{card.value}</p>
          </div>
        ))}
      </div>

      {records.length > 0 ? (
        <>
          {/* Charts */}
          <MetricsCharts records={records} />

          {/* Table */}
          <VideoEngagementTable records={records} />
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--border)] p-12 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)] mb-1">No performance data yet</p>
          <p className="text-sm text-[var(--text-muted)] mb-4">
            Import a Looker Studio CSV export or sync from Meta Ads.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button size="sm" variant="primary" onClick={() => setShowImport(true)}>Import CSV</Button>
            {hasMetaAccount && (
              <Button size="sm" variant="secondary" onClick={handleMetaSync} loading={syncing}>Sync from Meta</Button>
            )}
          </div>
        </div>
      )}

      {showImport && (
        <CsvImportDialog
          clientId={clientId}
          onClose={() => setShowImport(false)}
          onSuccess={() => { setShowImport(false); router.refresh() }}
        />
      )}
    </div>
  )
}
