'use client'

import { useState, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table'
import { formatCurrency, formatNumber, formatPercent, formatDate } from '@/lib/utils'
import type { PerformanceRecord } from '@/types'

interface VideoEngagementTableProps {
  records: PerformanceRecord[]
}

const col = createColumnHelper<PerformanceRecord>()

function pct(num: number, denom: number) {
  return denom > 0 ? (num / denom) * 100 : 0
}

export function VideoEngagementTable({ records }: VideoEngagementTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'date_start', desc: true }])
  const [globalFilter, setGlobalFilter] = useState('')

  const columns = useMemo(
    () => [
      col.accessor('ad_name', {
        header: 'Ad Name',
        cell: (info) => (
          <span className="font-medium text-[var(--text-primary)]">
            {info.getValue() ?? 'Unnamed Ad'}
          </span>
        ),
      }),
      col.accessor('date_start', {
        header: 'Date',
        cell: (info) => (
          <span className="text-[var(--text-muted)]">
            {formatDate(info.getValue(), 'MMM d')}–{formatDate(info.row.original.date_stop, 'MMM d')}
          </span>
        ),
      }),
      col.accessor('impressions', {
        header: 'Impressions',
        cell: (info) => <span className="tabular-nums">{formatNumber(info.getValue())}</span>,
      }),
      col.accessor('spend', {
        header: 'Spend',
        cell: (info) => <span className="tabular-nums">{formatCurrency(info.getValue())}</span>,
      }),
      col.accessor('ctr', {
        header: 'CTR',
        cell: (info) => <Metric value={info.getValue()} format="pct2" good={1.5} ok={0.8} />,
      }),
      col.accessor('cpm', {
        header: 'CPM',
        cell: (info) => <span className="tabular-nums">{formatCurrency(info.getValue())}</span>,
      }),
      col.accessor('video_views', {
        header: 'Thumbstop',
        cell: (info) => {
          const r = info.row.original
          const rate = pct(r.video_views, r.impressions)
          return <Metric value={rate} format="pct1" good={30} ok={20} label={formatPercent(rate, 1)} />
        },
      }),
      col.accessor('thruplay_watched', {
        header: 'Hold Rate',
        cell: (info) => {
          const r = info.row.original
          const rate = pct(r.thruplay_watched, r.video_views)
          return <Metric value={rate} format="pct1" good={25} ok={15} label={formatPercent(rate, 1)} />
        },
      }),
      col.accessor('video_p100_watched', {
        header: 'Completion',
        cell: (info) => {
          const r = info.row.original
          const rate = pct(r.video_p100_watched, r.video_views)
          return <Metric value={rate} format="pct1" good={15} ok={8} label={formatPercent(rate, 1)} />
        },
      }),
    ],
    []
  )

  const table = useReactTable({
    data: records,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  return (
    <div className="rounded-xl border border-[var(--border)] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <h3 className="text-sm font-medium text-[var(--text-primary)]">Ad Performance</h3>
        <input
          type="text"
          placeholder="Filter ads…"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-lg bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] w-40 transition-colors"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide whitespace-nowrap cursor-pointer select-none"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === 'asc' && ' ↑'}
                      {header.column.getIsSorted() === 'desc' && ' ↓'}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 whitespace-nowrap">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
                  No ads match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Color-coded metric cell
function Metric({
  value,
  good,
  ok,
  label,
}: {
  value: number
  format: 'pct1' | 'pct2'
  good: number
  ok: number
  label?: string
}) {
  const color =
    value >= good
      ? 'text-emerald-400'
      : value >= ok
      ? 'text-amber-400'
      : 'text-red-400'

  return (
    <span className={`tabular-nums font-medium ${color}`}>
      {label ?? `${value.toFixed(2)}%`}
    </span>
  )
}
