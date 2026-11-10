'use client'

import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { STATUS_META, generateIdeas, taskKey } from '@/lib/tracker/engine'
import type { Benchmarks, Creative, Idea, Rating } from '@/lib/tracker/types'
import { cn, formatCurrency, formatNumber } from '@/lib/utils'
import { useTrackerStore } from '@/store/tracker'
import { pct } from './format'

const RATING_STYLE: Record<Rating, string> = {
  strong: 'text-emerald-400',
  average: 'text-[var(--text-secondary)]',
  weak: 'text-red-400',
  na: 'text-[var(--text-muted)]',
}
const RATING_LABEL: Record<Rating, string> = {
  strong: 'Above average',
  average: 'Average',
  weak: 'Below average',
  na: '—',
}

interface Props {
  creative: Creative
  benchmarks: Benchmarks
  onClose: () => void
}

export function CreativeDetail({ creative: c, benchmarks, onClose }: Props) {
  const settings = useTrackerStore((s) => s.settings)
  const tasks = useTrackerStore((s) => s.tasks)
  const addTask = useTrackerStore((s) => s.addTask)

  const ruleIdeas = generateIdeas(c)
  const [aiEnabled, setAiEnabled] = useState(false)
  const [aiIdeas, setAiIdeas] = useState<Idea[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/tracker/ideas')
      .then((r) => r.json())
      .then((d) => setAiEnabled(!!d.enabled))
      .catch(() => setAiEnabled(false))
  }, [])

  async function askAi() {
    setLoading(true)
    try {
      const res = await fetch('/api/tracker/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creative: c,
          benchmarks,
          settings,
          existingIdeas: [...ruleIdeas, ...aiIdeas].map((i) => i.title),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Request failed')
      const stamp = Date.now()
      setAiIdeas((prev) => [
        ...prev,
        ...data.ideas.map((i: Omit<Idea, 'key' | 'priority'>, n: number) => ({
          ...i,
          key: `ai-${stamp}-${n}`,
          priority: 2 as const,
        })),
      ])
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not get AI ideas')
    } finally {
      setLoading(false)
    }
  }

  const funnel = [
    { label: 'Hook rate', help: '3-sec plays ÷ impressions', value: c.hookRate, bench: benchmarks.hookRate, rating: c.ratings.hook },
    { label: 'Hold rate', help: 'ThruPlays ÷ 3-sec plays', value: c.holdRate, bench: benchmarks.holdRate, rating: c.ratings.hold },
    { label: 'CTR', help: 'Link clicks ÷ impressions', value: c.ctr, bench: benchmarks.ctr, rating: c.ratings.ctr },
    { label: 'Conversion rate', help: 'Results ÷ link clicks', value: c.cvr, bench: benchmarks.cvr, rating: c.ratings.cvr },
  ]

  const meta = STATUS_META[c.status]

  function renderIdea(idea: Idea, source: 'rule' | 'ai') {
    const added = tasks.some((t) => t.key === taskKey(c.id, idea.key))
    return (
      <li key={idea.key} className="flex items-start justify-between gap-3 p-3 rounded-lg border border-[var(--border)] bg-[var(--bg-base)]">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {idea.title}
            {source === 'ai' && <Badge variant="purple" className="ml-2">AI</Badge>}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">{idea.why}</p>
        </div>
        <Button
          size="sm"
          variant={added ? 'ghost' : 'secondary'}
          disabled={added}
          className="shrink-0"
          onClick={() => addTask(c, idea, source) && toast.success('Task added')}
        >
          {added ? 'In tasks' : 'Add task'}
        </Button>
      </li>
    )
  }

  return (
    <Dialog open onClose={onClose} size="lg" title={c.name} description={c.reason}>
      <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <Badge variant={meta.badge}>{meta.label}</Badge>
          <span>{c.format === 'video' ? 'Video' : 'Static'}</span>
          <span>·</span>
          <span>{formatCurrency(c.spend)} spent</span>
          <span>·</span>
          <span>{formatNumber(c.conversions)} results</span>
          <span>·</span>
          <span>
            CPA {c.cpa === null ? '—' : formatCurrency(c.cpa)} vs {formatCurrency(settings.targetCpa)} target
          </span>
          {c.frequency > 0 && (
            <>
              <span>·</span>
              <span>Frequency {c.frequency.toFixed(1)}</span>
            </>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">
            Where it wins and loses
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {funnel.map((f) => (
              <div key={f.label} className="p-3 rounded-lg border border-[var(--border)] bg-[var(--bg-base)]" title={f.help}>
                <p className="text-xs text-[var(--text-muted)]">{f.label}</p>
                <p className="text-lg font-semibold text-[var(--text-primary)]">{pct(f.value)}</p>
                <p className={cn('text-xs', RATING_STYLE[f.rating])}>{RATING_LABEL[f.rating]}</p>
                <p className="text-[11px] text-[var(--text-muted)]">Account {pct(f.bench)}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">What to do next</h3>
            {aiEnabled && (
              <Button size="sm" variant="secondary" loading={loading} onClick={askAi}>
                More ideas with AI
              </Button>
            )}
          </div>
          <ul className="space-y-2">
            {ruleIdeas.map((i) => renderIdea(i, 'rule'))}
            {aiIdeas.map((i) => renderIdea(i, 'ai'))}
          </ul>
          {!aiEnabled && (
            <p className="text-xs text-[var(--text-muted)] mt-2">
              Set <code>ANTHROPIC_API_KEY</code> on the server to add AI-written ideas alongside these rules.
            </p>
          )}
        </div>
      </div>
    </Dialog>
  )
}
