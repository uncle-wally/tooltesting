'use client'

import { cn } from '@/lib/utils'
import type { KotBackwardWalkEntry } from '@/types/kot'

interface BackwardWalkRowProps {
  entry: KotBackwardWalkEntry
  onChange: (entry: KotBackwardWalkEntry) => void
}

export function BackwardWalkRow({ entry, onChange }: BackwardWalkRowProps) {
  return (
    <div
      className={cn(
        'px-4 py-3 flex flex-col gap-3',
        entry.done && 'bg-[var(--bg-elevated)]/40'
      )}
    >
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={entry.done}
          onChange={(e) => onChange({ ...entry, done: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)] shrink-0"
        />
        <span>
          <span
            className={cn(
              'text-sm font-medium text-[var(--text-primary)] block',
              entry.done && 'line-through text-[var(--text-muted)]'
            )}
          >
            Backward Walking
          </span>
          <span className="text-xs text-[var(--text-muted)]">1 × 5 min — read time and distance off the console</span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3 pl-7 text-xs text-[var(--text-muted)]">
        <label className="flex items-center gap-1.5">
          time (min)
          <input
            type="number"
            min={0}
            value={entry.timeMin ?? ''}
            onChange={(e) => onChange({ ...entry, timeMin: e.target.value === '' ? undefined : Number(e.target.value) })}
            className="w-16 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] outline-none"
          />
        </label>
        <label className="flex items-center gap-1.5">
          distance
          <input
            type="number"
            min={0}
            step="0.01"
            value={entry.distance ?? ''}
            onChange={(e) => onChange({ ...entry, distance: e.target.value === '' ? undefined : Number(e.target.value) })}
            className="w-20 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] outline-none"
          />
          <select
            value={entry.distanceUnit ?? 'mi'}
            onChange={(e) => onChange({ ...entry, distanceUnit: e.target.value as 'mi' | 'km' })}
            className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] outline-none"
          >
            <option value="mi">mi</option>
            <option value="km">km</option>
          </select>
        </label>
        <label className="flex items-center gap-1.5">
          pain during
          <input
            type="number"
            min={0}
            max={10}
            value={entry.painDuring ?? ''}
            onChange={(e) => onChange({ ...entry, painDuring: e.target.value === '' ? undefined : Number(e.target.value) })}
            className="w-12 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] outline-none"
            placeholder="0-10"
          />
        </label>
        <label className="flex items-center gap-1.5">
          pain after
          <input
            type="number"
            min={0}
            max={10}
            value={entry.painAfter ?? ''}
            onChange={(e) => onChange({ ...entry, painAfter: e.target.value === '' ? undefined : Number(e.target.value) })}
            className="w-12 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] outline-none"
            placeholder="0-10"
          />
        </label>
      </div>
    </div>
  )
}
