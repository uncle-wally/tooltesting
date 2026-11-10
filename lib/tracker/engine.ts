import type {
  Benchmarks,
  Creative,
  CreativeStatus,
  Idea,
  Rating,
  TrackerRow,
  TrackerSettings,
} from './types'

export const DEFAULT_SETTINGS: TrackerSettings = {
  targetCpa: 50,
  minSpend: 100,
  frequencyCap: 3,
}

export const STATUS_META: Record<
  CreativeStatus,
  { label: string; badge: 'success' | 'warning' | 'info' | 'danger' | 'default'; blurb: string }
> = {
  scale: { label: 'Scale', badge: 'success', blurb: 'At or under target CPA' },
  fatiguing: { label: 'Fatiguing', badge: 'warning', blurb: 'Working, but wearing out' },
  iterate: { label: 'Iterate', badge: 'info', blurb: 'Within 50% of target' },
  cut: { label: 'Cut', badge: 'danger', blurb: 'Well over target' },
  testing: { label: 'Testing', badge: 'default', blurb: 'Not enough spend yet' },
}

const div = (a: number, b: number): number | null => (b > 0 ? a / b : null)

export function slug(name: string): string {
  return name.trim().toLowerCase()
}

interface Totals {
  spend: number
  impressions: number
  clicks: number
  conversions: number
  video3s: number
  thruplays: number
}

function sum(rows: TrackerRow[]): Totals {
  const t: Totals = { spend: 0, impressions: 0, clicks: 0, conversions: 0, video3s: 0, thruplays: 0 }
  for (const r of rows) {
    t.spend += r.spend
    t.impressions += r.impressions
    t.clicks += r.clicks
    t.conversions += r.conversions
    t.video3s += r.video3s
    t.thruplays += r.thruplays
  }
  return t
}

export function computeBenchmarks(rows: TrackerRow[]): Benchmarks {
  const t = sum(rows)
  // Hook and hold benchmarks only count video rows, so statics don't drag them down
  const v = sum(rows.filter((r) => r.video3s > 0))
  const cpm = div(t.spend, t.impressions)
  return {
    cpa: div(t.spend, t.conversions),
    hookRate: div(v.video3s, v.impressions),
    holdRate: div(v.thruplays, v.video3s),
    ctr: div(t.clicks, t.impressions),
    cvr: div(t.conversions, t.clicks),
    cpm: cpm === null ? null : cpm * 1000,
  }
}

function rate(value: number | null, benchmark: number | null): Rating {
  if (value === null || benchmark === null || benchmark === 0) return 'na'
  const ratio = value / benchmark
  if (ratio >= 1.15) return 'strong'
  if (ratio <= 0.85) return 'weak'
  return 'average'
}

/** CPA of the later half of periods over the earlier half; null when it can't be measured. */
function cpaTrend(rows: TrackerRow[]): number | null {
  const dated = rows.filter((r) => r.dateStart).sort((a, b) => a.dateStart!.localeCompare(b.dateStart!))
  if (dated.length < 2) return null
  const mid = Math.floor(dated.length / 2)
  const early = sum(dated.slice(0, mid))
  const late = sum(dated.slice(mid))
  const earlyCpa = div(early.spend, early.conversions)
  const lateCpa = div(late.spend, late.conversions)
  if (earlyCpa === null) return null
  // Spending with nothing to show for it in the later half counts as a sharp decline
  if (lateCpa === null) return late.spend > earlyCpa ? 2 : null
  return lateCpa / earlyCpa
}

function classify(
  c: Pick<Creative, 'spend' | 'conversions' | 'cpa' | 'frequency' | 'cpaTrend'>,
  s: TrackerSettings
): { status: CreativeStatus; reason: string } {
  const money = (n: number) => `$${n.toFixed(2)}`

  if (c.cpa === null) {
    if (c.spend >= Math.max(s.minSpend, s.targetCpa * 2)) {
      return { status: 'cut', reason: `${money(c.spend)} spent with no results (2× target CPA)` }
    }
    return { status: 'testing', reason: `No results yet on ${money(c.spend)} spend` }
  }
  if (c.spend < s.minSpend) {
    return { status: 'testing', reason: `${money(c.spend)} of ${money(s.minSpend)} minimum spend` }
  }

  const vsTarget = c.cpa / s.targetCpa
  const pct = `${Math.abs(Math.round((vsTarget - 1) * 100))}%`

  if (vsTarget <= 1.2) {
    if (c.frequency >= s.frequencyCap) {
      return { status: 'fatiguing', reason: `CPA ${money(c.cpa)} but frequency is ${c.frequency.toFixed(1)}` }
    }
    if (c.cpaTrend !== null && c.cpaTrend >= 1.25) {
      return {
        status: 'fatiguing',
        reason: `CPA ${money(c.cpa)}, up ${Math.round((c.cpaTrend - 1) * 100)}% in recent periods`,
      }
    }
  }
  if (vsTarget <= 1) return { status: 'scale', reason: `CPA ${money(c.cpa)}, ${pct} under target` }
  if (vsTarget <= 1.5) return { status: 'iterate', reason: `CPA ${money(c.cpa)}, ${pct} over target` }
  return { status: 'cut', reason: `CPA ${money(c.cpa)}, ${pct} over target` }
}

/** Roll imported rows up to one record per creative and give each a verdict. */
export function buildCreatives(rows: TrackerRow[], settings: TrackerSettings): Creative[] {
  const bench = computeBenchmarks(rows)
  const groups = new Map<string, TrackerRow[]>()
  for (const r of rows) {
    const id = slug(r.name)
    const g = groups.get(id)
    if (g) g.push(r)
    else groups.set(id, [r])
  }

  const creatives: Creative[] = []
  for (const [id, group] of groups) {
    const t = sum(group)
    // Impression-weighted frequency across periods
    const freqWeight = group.reduce((a, r) => a + (r.frequency > 0 ? r.impressions || 1 : 0), 0)
    const frequency =
      freqWeight > 0 ? group.reduce((a, r) => a + r.frequency * (r.impressions || 1), 0) / freqWeight : 0
    const dates = group.flatMap((r) => [r.dateStart, r.dateStop]).filter((d): d is string => !!d).sort()
    const cpm = div(t.spend, t.impressions)

    const base = {
      ...t,
      frequency,
      cpa: div(t.spend, t.conversions),
      hookRate: t.video3s > 0 ? div(t.video3s, t.impressions) : null,
      holdRate: t.video3s > 0 ? div(t.thruplays, t.video3s) : null,
      ctr: div(t.clicks, t.impressions),
      cvr: div(t.conversions, t.clicks),
      cpm: cpm === null ? null : cpm * 1000,
      cpaTrend: cpaTrend(group),
    }

    creatives.push({
      id,
      name: group[0].name,
      format: t.video3s > 0 ? 'video' : 'static',
      periods: group.length,
      firstSeen: dates[0] ?? null,
      lastSeen: dates[dates.length - 1] ?? null,
      ...base,
      ...classify(base, settings),
      ratings: {
        hook: rate(base.hookRate, bench.hookRate),
        hold: rate(base.holdRate, bench.holdRate),
        ctr: rate(base.ctr, bench.ctr),
        cvr: rate(base.cvr, bench.cvr),
      },
    })
  }

  return creatives.sort((a, b) => b.spend - a.spend)
}

/**
 * Rule-based playbook: what to do next with a creative, given its verdict and
 * which stage of the funnel (hook → hold → click → convert) is strong or weak.
 */
export function generateIdeas(c: Creative): Idea[] {
  const ideas: Idea[] = []
  const { hook, hold, ctr, cvr } = c.ratings
  const video = c.format === 'video'
  const add = (idea: Idea) => ideas.push(idea)

  if (c.status === 'testing') {
    const early = hook === 'strong' || ctr === 'strong'
    add({
      key: 'test-wait',
      type: 'test',
      title: early ? 'Keep it running: early signals are strong' : 'Let it reach minimum spend before judging',
      why: early
        ? 'Hook or click-through is already above your account average, so it deserves the full test budget.'
        : c.reason,
      priority: 3,
    })
    return ideas
  }

  if (c.status === 'scale') {
    add({
      key: 'scale-budget',
      type: 'scale',
      title: 'Raise budget 20–30% or move it into the scaling campaign',
      why: `${c.reason}. Increase in steps so delivery doesn't reset.`,
      priority: 1,
    })
    add({
      key: 'scale-hooks',
      type: 'iterate',
      title: video
        ? 'Cut 3 new hooks onto the same body'
        : 'Make 3 headline and first-line variations of this image',
      why: 'The concept is proven. New openers extend its life and find more of the same audience before it fatigues.',
      priority: 2,
    })
    add({
      key: 'scale-format',
      type: 'iterate',
      title: video
        ? 'Turn the winning angle into a static and a 15-second cutdown'
        : 'Turn the winning angle into a short video or UGC version',
      why: 'A winning message usually transfers across formats and reaches placements this version does not.',
      priority: 3,
    })
  }

  if (c.status === 'fatiguing') {
    add({
      key: 'refresh-opener',
      type: 'refresh',
      title: video
        ? 'Refresh the first 3 seconds and thumbnail, keep the body'
        : 'Refresh the visual: new image, same headline and offer',
      why: `${c.reason}. The audience has seen this one; a new opener resets attention without losing the message that converts.`,
      priority: 1,
    })
    add({
      key: 'refresh-remake',
      type: 'refresh',
      title: video
        ? 'Reshoot the same script with a different creator or setting'
        : 'Rebuild the same message in a new layout or colour treatment',
      why: 'Have a replacement ready before performance drops below target.',
      priority: 2,
    })
    add({
      key: 'refresh-hold-budget',
      type: 'scale',
      title: 'Hold budget flat until the refresh is live',
      why: 'Pushing more spend at a tired creative raises frequency and CPA faster.',
      priority: 3,
    })
  }

  if (c.status === 'cut') {
    add({
      key: 'cut-pause',
      type: 'cut',
      title: 'Pause this creative',
      why: `${c.reason}. Move the budget to creatives marked Scale.`,
      priority: 1,
    })
  }

  // Funnel diagnosis applies to anything that is close to target or declining.
  // For a creative being cut these are lessons for the next version, not urgent work.
  if (c.status === 'iterate' || c.status === 'fatiguing' || c.status === 'cut') {
    const salvage = c.status === 'cut'
    const fixPriority = salvage ? 2 : 1
    if (video && hook === 'weak' && (ctr !== 'weak' || cvr !== 'weak')) {
      add({
        key: 'fix-hook',
        type: 'iterate',
        title: 'Test 3 new hooks on this body',
        why: 'People who get past the opening click and convert at a normal rate, but the first 3 seconds stop fewer of them than your average ad.',
        priority: fixPriority,
      })
    }
    if (video && hook === 'strong' && hold === 'weak') {
      add({
        key: 'fix-hold',
        type: 'iterate',
        title: 'Re-cut the body: shorten it and bring the payoff forward',
        why: 'The hook stops the scroll but viewers drop off before the end. Tighten the middle and add a pattern interrupt.',
        priority: fixPriority,
      })
    }
    if (video && hook === 'strong' && salvage) {
      add({
        key: 'salvage-hook',
        type: 'iterate',
        title: 'Reuse this hook on the body of a winning creative',
        why: 'The opener beats your account average even though the ad as a whole misses target.',
        priority: 2,
      })
    }
    if (ctr === 'weak' && hook !== 'weak') {
      add({
        key: 'fix-cta',
        type: 'iterate',
        title: 'Strengthen the call to action and show the offer earlier',
        why: 'Attention is fine but few people click. Make the next step and the reason to take it explicit.',
        priority: fixPriority,
      })
    }
    if (cvr === 'weak' && ctr !== 'weak') {
      add({
        key: 'fix-cvr',
        type: 'iterate',
        title: 'Match the landing page to the promise in this ad',
        why: 'People click but do not convert, which usually means the page or form does not deliver what the ad set up.',
        priority: fixPriority,
      })
    }
  }

  if (c.status === 'iterate' && ideas.length === 0) {
    add({
      key: 'iterate-angle',
      type: 'iterate',
      title: 'Test one new angle with the same production style',
      why: `${c.reason}, and no single funnel stage stands out as the weak link, so change the message rather than the execution.`,
      priority: 2,
    })
  }

  return ideas.sort((a, b) => a.priority - b.priority)
}

export function taskKey(creativeId: string, ideaKey: string): string {
  return `${creativeId}::${ideaKey}`
}
