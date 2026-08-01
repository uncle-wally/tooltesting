'use client'

import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useKotStore } from '@/store/kot'
import { KOT_EXERCISES, KOT_WATCHED_EXERCISE_IDS, KOT_BACKWARD_WALK_ID } from '@/lib/kot/plan'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { useHasMounted } from '../_lib/useHasMounted'
import type { KotSession } from '@/types/kot'

const TOOLTIP_STYLE = {
  backgroundColor: '#1a1a1f',
  border: '1px solid #27272a',
  borderRadius: '8px',
  color: '#fafafa',
  fontSize: '12px',
}

function maxWatchedPain(session: KotSession): number | undefined {
  const values: number[] = []
  for (const id of KOT_WATCHED_EXERCISE_IDS) {
    const e = session.entries[id]
    if (e?.painDuring != null) values.push(e.painDuring)
    if (e?.painAfter != null) values.push(e.painAfter)
  }
  if (session.backwardWalk?.painDuring != null) values.push(session.backwardWalk.painDuring)
  if (session.backwardWalk?.painAfter != null) values.push(session.backwardWalk.painAfter)
  return values.length ? Math.max(...values) : undefined
}

function exerciseName(id: string) {
  if (id === KOT_BACKWARD_WALK_ID) return 'Backward Walking'
  return KOT_EXERCISES.find((e) => e.id === id)?.name ?? id
}

export default function KotHistoryPage() {
  const sessions = useKotStore((s) => s.sessions)
  const deleteSession = useKotStore((s) => s.deleteSession)
  const [expanded, setExpanded] = useState<string | null>(null)
  const mounted = useHasMounted()

  const sorted = useMemo(() => [...sessions].sort((a, b) => b.date.localeCompare(a.date)), [sessions])

  const chartData = useMemo(
    () =>
      [...sessions]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((s) => ({
          date: s.date,
          maxPain: maxWatchedPain(s) ?? 0,
          walkDistance: s.backwardWalk?.distance ?? 0,
        })),
    [sessions]
  )

  if (!mounted) return null

  if (sorted.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <EmptyState
          title="No sessions logged yet"
          description="Log today's workout on the Today tab and it'll show up here."
        />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-lg font-bold text-[var(--text-primary)]">History</h1>

      {sessions.length > 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
            <h3 className="text-sm font-medium text-[var(--text-primary)] mb-4">Medial-knee pain (max reported)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#71717a', fontSize: 11 }}
                  tickFormatter={(v) => format(parseISO(v), 'MMM d')}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis domain={[0, 10]} tick={{ fill: '#71717a', fontSize: 11 }} tickLine={false} axisLine={false} width={24} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(l) => format(parseISO(l as string), 'MMM d, yyyy')} />
                <Line type="monotone" dataKey="maxPain" stroke="#f87171" strokeWidth={2} dot={{ r: 3 }} name="Pain (0-10)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
            <h3 className="text-sm font-medium text-[var(--text-primary)] mb-4">Backward walking distance</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#71717a', fontSize: 11 }}
                  tickFormatter={(v) => format(parseISO(v), 'MMM d')}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis tick={{ fill: '#71717a', fontSize: 11 }} tickLine={false} axisLine={false} width={30} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(l) => format(parseISO(l as string), 'MMM d, yyyy')} />
                <Line type="monotone" dataKey="walkDistance" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} name="Distance" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[var(--border)] divide-y divide-[var(--border)] bg-[var(--bg-surface)]">
        {sorted.map((session) => {
          const doneCount =
            Object.values(session.entries).filter((e) => e.done).length + (session.backwardWalk?.done ? 1 : 0)
          const pain = maxWatchedPain(session)
          const isOpen = expanded === session.id

          return (
            <div key={session.id}>
              <button
                onClick={() => setExpanded(isOpen ? null : session.id)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-[var(--bg-elevated)] transition-colors text-left cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {format(parseISO(session.date), 'EEEE, MMM d, yyyy')}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {doneCount} / {KOT_EXERCISES.length} done
                    {session.backwardWalk?.distance != null &&
                      ` · walked ${session.backwardWalk.distance} ${session.backwardWalk.distanceUnit ?? 'mi'}`}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {pain != null && (
                    <span
                      className={cn(
                        'text-xs font-medium px-2 py-0.5 rounded-md',
                        pain >= 4 ? 'bg-red-900/50 text-red-400' : 'bg-zinc-800 text-zinc-400'
                      )}
                    >
                      pain {pain}/10
                    </span>
                  )}
                  <span className="text-[var(--text-muted)] text-xs">{isOpen ? '▲' : '▼'}</span>
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 space-y-2">
                  {Object.entries(session.entries)
                    .filter(([, e]) => e.done || e.actual || e.painDuring != null)
                    .map(([id, e]) => (
                      <div
                        key={id}
                        className="flex items-center justify-between text-xs text-[var(--text-secondary)] border-b border-[var(--border)] pb-1.5"
                      >
                        <span>{exerciseName(id)}</span>
                        <span className="text-[var(--text-muted)]">
                          {e.actual && `${e.actual} · `}
                          {e.painDuring != null && `pain ${e.painDuring}/10`}
                        </span>
                      </div>
                    ))}
                  {session.backwardWalk && (
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] border-b border-[var(--border)] pb-1.5">
                      <span>Backward Walking</span>
                      <span className="text-[var(--text-muted)]">
                        {session.backwardWalk.timeMin != null && `${session.backwardWalk.timeMin} min · `}
                        {session.backwardWalk.distance != null &&
                          `${session.backwardWalk.distance} ${session.backwardWalk.distanceUnit ?? 'mi'} · `}
                        {session.backwardWalk.painDuring != null && `during ${session.backwardWalk.painDuring}/10 · `}
                        {session.backwardWalk.painAfter != null && `after ${session.backwardWalk.painAfter}/10`}
                      </span>
                    </div>
                  )}
                  {session.note && <p className="text-xs text-[var(--text-secondary)] pt-1">{session.note}</p>}
                  <div className="pt-2">
                    <Button variant="danger" size="sm" onClick={() => deleteSession(session.id)}>
                      Delete session
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
