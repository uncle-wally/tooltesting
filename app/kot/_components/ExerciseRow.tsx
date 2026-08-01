'use client'

import { cn } from '@/lib/utils'
import type { KotExercise, KotExerciseEntry } from '@/types/kot'

interface ExerciseRowProps {
  exercise: KotExercise
  entry: KotExerciseEntry
  watched: boolean
  onChange: (entry: KotExerciseEntry) => void
}

function PainInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: number | undefined
  onChange: (v: number | undefined) => void
}) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
      {label}
      <input
        type="number"
        min={0}
        max={10}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        className="w-12 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-1.5 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] outline-none"
        placeholder="0-10"
      />
    </label>
  )
}

export function ExerciseRow({ exercise, entry, watched, onChange }: ExerciseRowProps) {
  return (
    <div
      className={cn(
        'px-4 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3',
        entry.done && 'bg-[var(--bg-elevated)]/40'
      )}
    >
      <label className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer">
        <input
          type="checkbox"
          checked={entry.done}
          onChange={(e) => onChange({ ...entry, done: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)] shrink-0"
        />
        <span className="min-w-0">
          <span
            className={cn(
              'text-sm font-medium text-[var(--text-primary)] block',
              entry.done && 'line-through text-[var(--text-muted)]'
            )}
          >
            {exercise.name}
            {watched && (
              <span className="ml-2 text-[10px] font-semibold uppercase tracking-wide text-amber-400">
                watch knee
              </span>
            )}
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            {exercise.sets} × {exercise.repsOrTime}
          </span>
          {exercise.note && (
            <span className="text-xs text-[var(--text-muted)] block mt-1 max-w-md">{exercise.note}</span>
          )}
        </span>
      </label>

      <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
        <input
          type="text"
          value={entry.actual ?? ''}
          onChange={(e) => onChange({ ...entry, actual: e.target.value })}
          placeholder="actual / notes"
          className="w-32 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] outline-none"
        />
        {watched && (
          <PainInput
            label="pain"
            value={entry.painDuring}
            onChange={(v) => onChange({ ...entry, painDuring: v })}
          />
        )}
      </div>
    </div>
  )
}
