'use client'

import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { formatDate, formatCurrency } from '@/lib/utils'
import type { PerformanceRecord } from '@/types'

interface MetricsChartsProps {
  records: PerformanceRecord[]
}

interface DailyData {
  date: string
  spend: number
  impressions: number
  clicks: number
  ctr: number
}

function groupByDate(records: PerformanceRecord[]): DailyData[] {
  const map = new Map<string, DailyData>()

  for (const r of records) {
    const existing = map.get(r.date_start)
    if (existing) {
      existing.spend += r.spend
      existing.impressions += r.impressions
      existing.clicks += r.clicks
    } else {
      map.set(r.date_start, {
        date: r.date_start,
        spend: r.spend,
        impressions: r.impressions,
        clicks: r.clicks,
        ctr: 0,
      })
    }
  }

  return Array.from(map.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({
      ...d,
      ctr: d.impressions > 0 ? parseFloat(((d.clicks / d.impressions) * 100).toFixed(2)) : 0,
    }))
    .slice(-30) // last 30 data points
}

const TOOLTIP_STYLE = {
  backgroundColor: '#1a1a1f',
  border: '1px solid #27272a',
  borderRadius: '8px',
  color: '#fafafa',
  fontSize: '12px',
}

export function MetricsCharts({ records }: MetricsChartsProps) {
  const dailyData = groupByDate(records)

  if (dailyData.length === 0) return null

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Spend over time */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <h3 className="text-sm font-medium text-[var(--text-primary)] mb-4">Spend Over Time</h3>
        <ResponsiveContainer width="100%" height={200}>
          <ComposedChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#71717a', fontSize: 11 }}
              tickFormatter={(v) => formatDate(v, 'MMM d')}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: '#71717a', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${v}`}
              width={50}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v) => formatCurrency(v as number)}
              labelFormatter={(l) => formatDate(l, 'MMM d, yyyy')}
            />
            <Bar dataKey="spend" fill="#6366f1" opacity={0.9} radius={[3, 3, 0, 0]} name="Spend" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* CTR over time */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <h3 className="text-sm font-medium text-[var(--text-primary)] mb-4">CTR Over Time</h3>
        <ResponsiveContainer width="100%" height={200}>
          <ComposedChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#71717a', fontSize: 11 }}
              tickFormatter={(v) => formatDate(v, 'MMM d')}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: '#71717a', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}%`}
              width={40}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(v) => `${(v as number).toFixed(2)}%`}
              labelFormatter={(l) => formatDate(l, 'MMM d, yyyy')}
            />
            <Line
              type="monotone"
              dataKey="ctr"
              stroke="#34d399"
              strokeWidth={2}
              dot={false}
              name="CTR"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
