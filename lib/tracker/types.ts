// Creative tracker — local-first types (no Supabase dependency)

/** One imported line: a creative's numbers for one reporting period. */
export interface TrackerRow {
  name: string
  dateStart: string | null
  dateStop: string | null
  spend: number
  impressions: number
  clicks: number
  conversions: number
  video3s: number
  thruplays: number
  frequency: number
}

export type TrackerField =
  | 'name'
  | 'dateStart'
  | 'dateStop'
  | 'spend'
  | 'impressions'
  | 'clicks'
  | 'conversions'
  | 'video3s'
  | 'thruplays'
  | 'frequency'
  // Ratio columns, used to back-fill counts when an export only has rates
  | 'ctr'
  | 'cpa'
  | 'hookRate'
  | 'holdRate'

export type ColumnMapping = Partial<Record<TrackerField, string>>

export interface TrackerSettings {
  /** Target cost per result. At or under this, a creative is working. */
  targetCpa: number
  /** Spend a creative needs before it gets a verdict. */
  minSpend: number
  /** Frequency at which a working creative is flagged as fatiguing. */
  frequencyCap: number
}

export type CreativeStatus = 'scale' | 'fatiguing' | 'iterate' | 'cut' | 'testing'
export type Rating = 'strong' | 'average' | 'weak' | 'na'

export interface Benchmarks {
  cpa: number | null
  hookRate: number | null
  holdRate: number | null
  ctr: number | null
  cvr: number | null
  cpm: number | null
}

export interface Creative {
  id: string
  name: string
  format: 'video' | 'static'
  periods: number
  firstSeen: string | null
  lastSeen: string | null
  spend: number
  impressions: number
  clicks: number
  conversions: number
  video3s: number
  thruplays: number
  frequency: number
  cpa: number | null
  hookRate: number | null
  holdRate: number | null
  ctr: number | null
  cvr: number | null
  cpm: number | null
  /** CPA of the most recent half of periods divided by the earlier half. >1 = getting worse. */
  cpaTrend: number | null
  status: CreativeStatus
  reason: string
  ratings: { hook: Rating; hold: Rating; ctr: Rating; cvr: Rating }
}

export type TaskType = 'scale' | 'iterate' | 'refresh' | 'cut' | 'test'
export type TaskStatus = 'todo' | 'doing' | 'done'

export interface Idea {
  /** Stable rule key, used to avoid creating the same task twice. */
  key: string
  type: TaskType
  title: string
  why: string
  priority: 1 | 2 | 3
}

export interface TrackerTask {
  id: string
  key: string
  creativeId: string
  creativeName: string
  type: TaskType
  title: string
  detail: string
  status: TaskStatus
  source: 'rule' | 'ai' | 'manual'
  createdAt: string
}
