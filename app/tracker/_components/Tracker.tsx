'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import toast from 'react-hot-toast'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { buildRows, autoMap, parseSheet, toCsv } from '@/lib/tracker/csv'
import { STATUS_META, buildCreatives, computeBenchmarks, generateIdeas } from '@/lib/tracker/engine'
import { SAMPLE_CSV } from '@/lib/tracker/sample'
import type { Creative, CreativeStatus, Rating, TrackerSettings } from '@/lib/tracker/types'
import { cn, formatCurrency, formatNumber } from '@/lib/utils'
import { useTrackerStore } from '@/store/tracker'
import { CreativeDetail } from './CreativeDetail'
import { ImportDialog } from './ImportDialog'
import { TaskList } from './TaskList'
import { download, pct } from './format'

type SortKey = 'spend' | 'conversions' | 'cpa' | 'hookRate' | 'holdRate' | 'ctr' | 'cvr' | 'frequency'

const COLUMNS: { key: SortKey; label: string; help?: string }[] = [
  { key: 'spend', label: 'Spend' },
  { key: 'conversions', label: 'Results' },
  { key: 'cpa', label: 'CPA' },
  { key: 'hookRate', label: 'Hook', help: '3-sec plays ÷ impressions' },
  { key: 'holdRate', label: 'Hold', help: 'ThruPlays ÷ 3-sec plays' },
  { key: 'ctr', label: 'CTR', help: 'Link clicks ÷ impressions' },
  { key: 'cvr', label: 'CVR', help: 'Results ÷ link clicks' },
  { key: 'frequency', label: 'Freq' },
]

const STATUS_ORDER: CreativeStatus[] = ['scale', 'fatiguing', 'iterate', 'cut', 'testing']

const RATING_TEXT: Record<Rating, string> = {
  strong: 'text-emerald-400',
  average: 'text-[var(--text-secondary)]',
  weak: 'text-red-400',
  na: 'text-[var(--text-secondary)]',
}

function SettingInput({
  label,
  field,
  prefix,
  step,
}: {
  label: string
  field: keyof TrackerSettings
  prefix?: string
  step?: number
}) {
  const value = useTrackerStore((s) => s.settings[field])
  const updateSettings = useTrackerStore((s) => s.updateSettings)
  return (
    <label className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
      {label}
      <span className="flex items-center rounded-md border border-[var(--border)] bg-[var(--bg-base)] px-2">
        {prefix && <span className="text-[var(--text-muted)]">{prefix}</span>}
        <input
          type="number"
          min={0}
          step={step ?? 1}
          value={value}
          onChange={(e) => {
            const n = parseFloat(e.target.value)
            if (Number.isFinite(n) && n > 0) updateSettings({ [field]: n })
          }}
          className="w-16 bg-transparent py-1.5 pl-1 text-xs text-[var(--text-primary)] outline-none"
        />
      </span>
    </label>
  )
}

export function Tracker() {
  const { rows, settings, tasks, importRows, syncTasks, clearAll } = useTrackerStore()
  // Data lives in localStorage, so render it only on the client to keep server and client markup in step
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  const [tab, setTab] = useState<'creatives' | 'tasks'>('creatives')
  const [showImport, setShowImport] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<CreativeStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'spend', dir: -1 })

  const creatives = useMemo(() => buildCreatives(rows, settings), [rows, settings])
  const benchmarks = useMemo(() => computeBenchmarks(rows), [rows])

  const counts = useMemo(() => {
    const c: Record<CreativeStatus, number> = { scale: 0, fatiguing: 0, iterate: 0, cut: 0, testing: 0 }
    for (const cr of creatives) c[cr.status]++
    return c
  }, [creatives])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return creatives
      .filter((c) => (statusFilter === 'all' || c.status === statusFilter) && (!q || c.name.toLowerCase().includes(q)))
      .sort((a, b) => {
        const av = a[sort.key]
        const bv = b[sort.key]
        // Creatives with no value for this metric always sink to the bottom
        if (av === null) return bv === null ? 0 : 1
        if (bv === null) return -1
        return (av - bv) * sort.dir
      })
  }, [creatives, statusFilter, search, sort])

  const selected = creatives.find((c) => c.id === selectedId) ?? null
  const openTasks = tasks.filter((t) => t.status !== 'done').length
  const totalSpend = creatives.reduce((a, c) => a + c.spend, 0)
  const scaleSpend = creatives.filter((c) => c.status === 'scale').reduce((a, c) => a + c.spend, 0)
  const cutSpend = creatives.filter((c) => c.status === 'cut').reduce((a, c) => a + c.spend, 0)

  function loadSample() {
    const sheet = parseSheet(SAMPLE_CSV)
    const { newTasks } = importRows(buildRows(sheet, autoMap(sheet.headers)).rows)
    toast.success(`Sample data loaded, ${newTasks} tasks created`)
  }

  function handleSync() {
    const n = syncTasks()
    toast.success(n ? `${n} new task${n === 1 ? '' : 's'} created` : 'Tasks are already up to date')
  }

  function handleClear() {
    if (window.confirm('Remove all imported creative data and tasks from this browser?')) clearAll()
  }

  function exportCreatives() {
    download(
      'creative-tracker.csv',
      toCsv(
        creatives.map((c) => ({
          Creative: c.name,
          Verdict: STATUS_META[c.status].label,
          Reason: c.reason,
          Format: c.format,
          Spend: c.spend.toFixed(2),
          Results: c.conversions,
          CPA: c.cpa?.toFixed(2) ?? '',
          'Hook rate': pct(c.hookRate),
          'Hold rate': pct(c.holdRate),
          CTR: pct(c.ctr, 2),
          CVR: pct(c.cvr, 2),
          Frequency: c.frequency ? c.frequency.toFixed(2) : '',
          'Next step': generateIdeas(c)[0]?.title ?? '',
        }))
      )
    )
  }

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === 'cpa' ? 1 : -1 }))
  }

  if (!hydrated) {
    return (
      <div className="flex justify-center p-16">
        <Spinner />
      </div>
    )
  }

  const kpis = [
    { label: 'Total spend', value: formatCurrency(totalSpend) },
    {
      label: 'Blended CPA',
      value: benchmarks.cpa === null ? '—' : formatCurrency(benchmarks.cpa),
      sub: `Target ${formatCurrency(settings.targetCpa)}`,
      tone: benchmarks.cpa === null ? '' : benchmarks.cpa <= settings.targetCpa ? 'text-emerald-400' : 'text-red-400',
    },
    {
      label: 'Spend on winners',
      value: totalSpend ? pct(scaleSpend / totalSpend, 0) : '—',
      sub: `${counts.scale} creative${counts.scale === 1 ? '' : 's'} to scale`,
    },
    {
      label: 'Spend to reallocate',
      value: formatCurrency(cutSpend),
      sub: `${counts.cut} creative${counts.cut === 1 ? '' : 's'} to cut`,
    },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Creative Tracker</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {creatives.length} creative{creatives.length === 1 ? '' : 's'} · stored in this browser
          </p>
        </div>
        <div className="flex items-center gap-2">
          {rows.length > 0 && (
            <>
              <Button size="sm" variant="ghost" onClick={handleClear}>Clear data</Button>
              <Button size="sm" variant="secondary" onClick={exportCreatives}>Export CSV</Button>
            </>
          )}
          <Button size="sm" variant="primary" onClick={() => setShowImport(true)}>Import data</Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] p-12 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)] mb-1">No creative data yet</p>
          <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto mb-4">
            Paste rows from your Google Sheet or upload an export from Meta Ads Manager, Motion or Looker Studio.
            Each creative gets a verdict against your target CPA and a list of next steps.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button size="sm" variant="primary" onClick={() => setShowImport(true)}>Import data</Button>
            <Button size="sm" variant="secondary" onClick={loadSample}>Try with sample data</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
            <SettingInput label="Target CPA" field="targetCpa" prefix="$" />
            <SettingInput label="Min spend to judge" field="minSpend" prefix="$" />
            <SettingInput label="Fatigue at frequency" field="frequencyCap" step={0.1} />
            <span className="text-xs text-[var(--text-muted)]">Verdicts update as you change these.</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {kpis.map((k) => (
              <div key={k.label} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
                <p className="text-xs text-[var(--text-muted)] mb-1">{k.label}</p>
                <p className={cn('text-xl font-bold text-[var(--text-primary)]', k.tone)}>{k.value}</p>
                {k.sub && <p className="text-xs text-[var(--text-muted)] mt-0.5">{k.sub}</p>}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-0.5 border-b border-[var(--border)]">
            {(['creatives', 'tasks'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'px-3 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors',
                  tab === t
                    ? 'border-[var(--accent)] text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                {t === 'creatives' ? `Creatives (${creatives.length})` : `Tasks (${openTasks} open)`}
              </button>
            ))}
            {tab === 'tasks' && (
              <Button size="sm" variant="ghost" className="ml-auto" onClick={handleSync}>
                Regenerate from data
              </Button>
            )}
          </div>

          {tab === 'tasks' ? (
            <TaskList />
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                    statusFilter === 'all'
                      ? 'bg-[var(--accent-subtle)] text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)]'
                  )}
                >
                  All ({creatives.length})
                </button>
                {STATUS_ORDER.map((s) => (
                  <button
                    key={s}
                    title={STATUS_META[s].blurb}
                    onClick={() => setStatusFilter(statusFilter === s ? 'all' : s)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      statusFilter === s
                        ? 'bg-[var(--accent-subtle)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)]'
                    )}
                  >
                    {STATUS_META[s].label} ({counts[s]})
                  </button>
                ))}
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search creatives"
                  aria-label="Search creatives"
                  className="ml-auto w-56 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-xs text-[var(--text-muted)]">
                      <th className="text-left font-medium px-4 py-2.5">Creative</th>
                      <th className="text-left font-medium px-3 py-2.5">Verdict</th>
                      {COLUMNS.map((col) => (
                        <th key={col.key} className="text-right font-medium px-3 py-2.5 whitespace-nowrap" title={col.help}>
                          <button onClick={() => toggleSort(col.key)} className="hover:text-[var(--text-primary)]">
                            {col.label}
                            {sort.key === col.key && (sort.dir === 1 ? ' ↑' : ' ↓')}
                          </button>
                        </th>
                      ))}
                      <th className="text-left font-medium px-3 py-2.5">Next step</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((c) => (
                      <CreativeRow key={c.id} creative={c} onOpen={() => setSelectedId(c.id)} />
                    ))}
                    {visible.length === 0 && (
                      <tr>
                        <td colSpan={COLUMNS.length + 3} className="px-4 py-10 text-center text-sm text-[var(--text-muted)]">
                          No creatives match this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Green and red rates are at least 15% above or below your account average. Click a creative for the
                full diagnosis.
              </p>
            </div>
          )}
        </>
      )}

      {showImport && <ImportDialog onClose={() => setShowImport(false)} />}
      {selected && (
        <CreativeDetail creative={selected} benchmarks={benchmarks} onClose={() => setSelectedId(null)} />
      )}
    </div>
  )
}

function CreativeRow({ creative: c, onOpen }: { creative: Creative; onOpen: () => void }) {
  const meta = STATUS_META[c.status]
  const next = generateIdeas(c)[0]
  const num = 'text-right px-3 py-2.5 tabular-nums whitespace-nowrap'
  return (
    <tr
      onClick={onOpen}
      className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--bg-hover)] cursor-pointer"
    >
      <td className="px-4 py-2.5 max-w-[280px]">
        <button className="block w-full text-left truncate font-medium text-[var(--text-primary)]" title={c.name}>
          {c.name}
        </button>
        <span className="text-xs text-[var(--text-muted)]">{c.format === 'video' ? 'Video' : 'Static'}</span>
      </td>
      <td className="px-3 py-2.5" title={c.reason}>
        <Badge variant={meta.badge}>{meta.label}</Badge>
      </td>
      <td className={cn(num, 'text-[var(--text-secondary)]')}>{formatCurrency(c.spend)}</td>
      <td className={cn(num, 'text-[var(--text-secondary)]')}>{formatNumber(c.conversions)}</td>
      <td className={cn(num, 'font-medium text-[var(--text-primary)]')}>
        {c.cpa === null ? '—' : formatCurrency(c.cpa)}
      </td>
      <td className={cn(num, RATING_TEXT[c.ratings.hook])}>{pct(c.hookRate)}</td>
      <td className={cn(num, RATING_TEXT[c.ratings.hold])}>{pct(c.holdRate)}</td>
      <td className={cn(num, RATING_TEXT[c.ratings.ctr])}>{pct(c.ctr, 2)}</td>
      <td className={cn(num, RATING_TEXT[c.ratings.cvr])}>{pct(c.cvr, 2)}</td>
      <td className={cn(num, 'text-[var(--text-secondary)]')}>{c.frequency ? c.frequency.toFixed(1) : '—'}</td>
      <td className="px-3 py-2.5 text-xs text-[var(--text-muted)] min-w-[220px]">{next?.title ?? '—'}</td>
    </tr>
  )
}
