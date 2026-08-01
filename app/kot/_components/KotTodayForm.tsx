'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/Button'
import { useKotStore } from '@/store/kot'
import {
  KOT_SECTIONS,
  KOT_EXERCISES,
  KOT_BACKWARD_WALK_ID,
  KOT_WATCHED_EXERCISE_IDS,
  exercisesBySection,
} from '@/lib/kot/plan'
import { ExerciseRow } from './ExerciseRow'
import { BackwardWalkRow } from './BackwardWalkRow'
import type { KotExerciseEntry, KotBackwardWalkEntry, KotSession } from '@/types/kot'

function blankEntries(): Record<string, KotExerciseEntry> {
  const entries: Record<string, KotExerciseEntry> = {}
  for (const ex of KOT_EXERCISES) {
    if (ex.id === KOT_BACKWARD_WALK_ID) continue
    entries[ex.id] = { done: false }
  }
  return entries
}

interface KotTodayFormProps {
  todayId: string
  session: KotSession | undefined
}

export function KotTodayForm({ todayId, session }: KotTodayFormProps) {
  const upsertSession = useKotStore((s) => s.upsertSession)

  const [entries, setEntries] = useState<Record<string, KotExerciseEntry>>(() => ({
    ...blankEntries(),
    ...session?.entries,
  }))
  const [backwardWalk, setBackwardWalk] = useState<KotBackwardWalkEntry>(
    () => session?.backwardWalk ?? { done: false }
  )
  const [note, setNote] = useState(() => session?.note ?? '')

  const doneCount = Object.values(entries).filter((e) => e.done).length + (backwardWalk.done ? 1 : 0)
  const total = KOT_EXERCISES.length

  function handleSave() {
    upsertSession({ id: todayId, date: todayId, entries, backwardWalk, note })
    toast.success('Session saved')
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[var(--text-primary)]">{format(new Date(), 'EEEE, MMM d')}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {doneCount} / {total} done
          </p>
        </div>
        <Button variant="primary" onClick={handleSave}>
          Save session
        </Button>
      </div>

      <div className="rounded-xl border border-dashed border-[var(--border)] p-3 text-xs text-[var(--text-muted)]">
        Low-energy day? Minimum viable session:{' '}
        <span className="text-[var(--text-secondary)]">
          Backward Walking → one knee-strength move → Active Couch Stretch
        </span>
        . Volume is self-regulated — adjust everything else by feel.
      </div>

      {KOT_SECTIONS.map((section) => (
        <div key={section.id}>
          <div className="mb-2">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {section.id} · {section.title}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">{section.description}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] divide-y divide-[var(--border)] bg-[var(--bg-surface)]">
            {exercisesBySection(section.id).map((ex) =>
              ex.id === KOT_BACKWARD_WALK_ID ? (
                <BackwardWalkRow key={ex.id} entry={backwardWalk} onChange={setBackwardWalk} />
              ) : (
                <ExerciseRow
                  key={ex.id}
                  exercise={ex}
                  entry={entries[ex.id] ?? { done: false }}
                  watched={KOT_WATCHED_EXERCISE_IDS.includes(ex.id)}
                  onChange={(entry) => setEntries((prev) => ({ ...prev, [ex.id]: entry }))}
                />
              )
            )}
          </div>
        </div>
      ))}

      <div>
        <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">Session notes</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="How did the knee feel overall? Anything to flag for Marco/physio?"
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] outline-none resize-none"
        />
      </div>

      <div className="flex justify-end pb-6">
        <Button variant="primary" onClick={handleSave}>
          Save session
        </Button>
      </div>
    </div>
  )
}
