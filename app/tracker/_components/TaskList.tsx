'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { toCsv } from '@/lib/tracker/csv'
import type { TaskStatus, TaskType } from '@/lib/tracker/types'
import { cn } from '@/lib/utils'
import { useTrackerStore } from '@/store/tracker'
import { download } from './format'

const TYPE_META: Record<TaskType, { label: string; badge: 'success' | 'warning' | 'info' | 'danger' | 'default' }> = {
  scale: { label: 'Scale', badge: 'success' },
  iterate: { label: 'Iterate', badge: 'info' },
  refresh: { label: 'Refresh', badge: 'warning' },
  cut: { label: 'Cut', badge: 'danger' },
  test: { label: 'Test', badge: 'default' },
}

const STATUS_LABEL: Record<TaskStatus, string> = { todo: 'To do', doing: 'In progress', done: 'Done' }
const FILTERS: (TaskStatus | 'open')[] = ['open', 'todo', 'doing', 'done']

export function TaskList() {
  const tasks = useTrackerStore((s) => s.tasks)
  const setTaskStatus = useTrackerStore((s) => s.setTaskStatus)
  const removeTask = useTrackerStore((s) => s.removeTask)
  const [filter, setFilter] = useState<TaskStatus | 'open'>('open')

  const visible = tasks.filter((t) => (filter === 'open' ? t.status !== 'done' : t.status === filter))

  function exportCsv() {
    download(
      'creative-tasks.csv',
      toCsv(
        tasks.map((t) => ({
          Creative: t.creativeName,
          Type: TYPE_META[t.type].label,
          Task: t.title,
          Why: t.detail,
          Status: STATUS_LABEL[t.status],
          Source: t.source,
          Created: t.createdAt.slice(0, 10),
        }))
      )
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                filter === f
                  ? 'bg-[var(--accent-subtle)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              )}
            >
              {f === 'open' ? 'Open' : STATUS_LABEL[f]} (
              {tasks.filter((t) => (f === 'open' ? t.status !== 'done' : t.status === f)).length})
            </button>
          ))}
        </div>
        <Button size="sm" variant="secondary" disabled={tasks.length === 0} onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-sm text-[var(--text-muted)]">
          {tasks.length === 0
            ? 'Tasks are created automatically when you import data, and from any idea on a creative.'
            : 'Nothing in this view.'}
        </div>
      ) : (
        <ul className="space-y-2">
          {visible.map((t) => (
            <li
              key={t.id}
              className="flex items-start gap-3 p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant={TYPE_META[t.type].badge}>{TYPE_META[t.type].label}</Badge>
                  {t.source === 'ai' && <Badge variant="purple">AI</Badge>}
                  <span className="text-xs text-[var(--text-muted)] truncate">{t.creativeName}</span>
                </div>
                <p className={cn('text-sm font-medium text-[var(--text-primary)]', t.status === 'done' && 'line-through opacity-60')}>
                  {t.title}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.detail}</p>
              </div>
              <select
                aria-label="Task status"
                value={t.status}
                onChange={(e) => setTaskStatus(t.id, e.target.value as TaskStatus)}
                className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
              >
                {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((s) => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
              <button
                aria-label="Delete task"
                title="Delete (it will not be recreated)"
                onClick={() => removeTask(t.id)}
                className="shrink-0 p-1.5 rounded-md text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--bg-hover)]"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
