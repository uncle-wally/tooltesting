import Papa from 'papaparse'
import type { ColumnMapping, TrackerField, TrackerRow } from './types'

export type RawRow = Record<string, string>

export interface ParsedSheet {
  headers: string[]
  rows: RawRow[]
}

export const FIELD_LABELS: Record<TrackerField, string> = {
  name: 'Creative / ad name',
  dateStart: 'Date (or period start)',
  dateStop: 'Period end',
  spend: 'Spend',
  impressions: 'Impressions',
  clicks: 'Link clicks',
  conversions: 'Results / conversions',
  video3s: '3-second video plays',
  thruplays: 'ThruPlays',
  frequency: 'Frequency',
  ctr: 'CTR %',
  cpa: 'CPA / cost per result',
  hookRate: 'Hook / thumbstop rate %',
  holdRate: 'Hold rate %',
}

/** Fields offered in the mapping step, in display order. */
export const MAPPABLE_FIELDS = Object.keys(FIELD_LABELS) as TrackerField[]

// Header aliases seen in Meta Ads Manager, Motion, Looker Studio and hand-built sheets.
// Order matters: earlier aliases win when several columns could match.
const ALIASES: Record<TrackerField, string[]> = {
  name: ['ad name', 'creative name', 'creative', 'ad', 'asset name', 'asset', 'name', 'ad creative'],
  dateStart: ['reporting starts', 'date start', 'day', 'date', 'week', 'launch date', 'start date'],
  dateStop: ['reporting ends', 'date stop', 'end date'],
  spend: ['amount spent', 'spend', 'cost', 'total spend', 'ad spend'],
  impressions: ['impressions', 'impr'],
  clicks: ['link clicks', 'outbound clicks', 'clicks (all)', 'clicks'],
  conversions: ['results', 'leads', 'purchases', 'conversions', 'website leads', 'on-facebook leads', 'website purchases', 'installs', 'app installs'],
  video3s: ['3-second video plays', '3 second video plays', '3s video plays', '3-second video views', 'video plays (3s)', '3s views'],
  thruplays: ['thruplays', 'thru plays', 'thruplay', 'video thruplays'],
  frequency: ['frequency', 'freq'],
  ctr: ['ctr (link click-through rate)', 'outbound ctr', 'link ctr', 'ctr (all)', 'ctr', 'click through rate', 'click-through rate'],
  cpa: ['cost per result', 'cpa', 'cost per lead', 'cpl', 'cost per purchase', 'cost per conversion', 'cost per acquisition'],
  hookRate: ['thumbstop ratio', 'thumbstop rate', 'thumb stop ratio', 'thumb stop rate', 'thumbstop', 'hook rate', 'hook score', '3s view rate'],
  holdRate: ['hold rate', 'hold score', 'thruplay rate'],
}

/** Lowercase, drop currency/unit suffixes like "(USD)", collapse whitespace. */
function normalizeHeader(h: string): string {
  return h
    .toLowerCase()
    .replace(/\((usd|gbp|eur|aud|cad|nzd|\$|£|€|%)\)/g, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseSheet(text: string): ParsedSheet {
  const { data, meta } = Papa.parse<RawRow>(text.trim(), {
    header: true,
    skipEmptyLines: 'greedy',
  })
  const headers = (meta.fields ?? []).filter((h) => h.trim() !== '')
  return { headers, rows: data }
}

/** Best-guess mapping from this sheet's headers to tracker fields. */
export function autoMap(headers: string[]): ColumnMapping {
  const normalized = headers.map((h) => ({ raw: h, norm: normalizeHeader(h) }))
  const used = new Set<string>()
  const mapping: ColumnMapping = {}

  for (const field of MAPPABLE_FIELDS) {
    for (const alias of ALIASES[field]) {
      const hit = normalized.find((h) => h.norm === alias && !used.has(h.raw))
      if (hit) {
        mapping[field] = hit.raw
        used.add(hit.raw)
        break
      }
    }
  }
  return mapping
}

function parseNum(v: string | undefined): number {
  if (!v) return 0
  const n = parseFloat(v.replace(/[^0-9.\-]/g, ''))
  return Number.isFinite(n) ? n : 0
}

/** Percent columns arrive as "2.5%", "2.5" or "0.025"; return a 0–1 ratio. */
function parseRatio(v: string | undefined): number {
  if (!v) return 0
  const n = parseNum(v)
  if (v.includes('%')) return n / 100
  return n > 1 ? n / 100 : n
}

function parseDate(v: string | undefined): string | null {
  if (!v) return null
  const s = v.trim()
  if (!s) return null
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
  const m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/)
  if (m) {
    // Assume M/D/Y unless the first number can't be a month
    let [month, day] = [Number(m[1]), Number(m[2])]
    if (month > 12) [month, day] = [day, month]
    const year = m[3].length === 2 ? `20${m[3]}` : m[3]
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }
  const t = Date.parse(s)
  return Number.isNaN(t) ? null : new Date(t).toISOString().slice(0, 10)
}

export interface BuildResult {
  rows: TrackerRow[]
  skipped: number
}

/** Turn raw sheet rows into tracker rows using the chosen column mapping. */
export function buildRows(sheet: ParsedSheet, mapping: ColumnMapping): BuildResult {
  const get = (row: RawRow, field: TrackerField) => {
    const col = mapping[field]
    return col ? row[col] : undefined
  }

  const rows: TrackerRow[] = []
  let skipped = 0

  for (const raw of sheet.rows) {
    const name = (get(raw, 'name') ?? '').trim()
    // Skip blank lines and the totals row that Ads Manager / Looker append
    if (!name || /^(total|totals|grand total|results from)/i.test(name)) {
      skipped++
      continue
    }

    const spend = parseNum(get(raw, 'spend'))
    const impressions = Math.round(parseNum(get(raw, 'impressions')))
    let clicks = Math.round(parseNum(get(raw, 'clicks')))
    let conversions = parseNum(get(raw, 'conversions'))
    let video3s = Math.round(parseNum(get(raw, 'video3s')))
    let thruplays = Math.round(parseNum(get(raw, 'thruplays')))

    // Back-fill counts from rate columns when the export only carries rates
    if (!clicks && impressions) clicks = Math.round(parseRatio(get(raw, 'ctr')) * impressions)
    if (!conversions && spend) {
      const cpa = parseNum(get(raw, 'cpa'))
      if (cpa > 0) conversions = Math.round(spend / cpa)
    }
    if (!video3s && impressions) video3s = Math.round(parseRatio(get(raw, 'hookRate')) * impressions)
    if (!thruplays && video3s) thruplays = Math.round(parseRatio(get(raw, 'holdRate')) * video3s)

    const dateStart = parseDate(get(raw, 'dateStart'))
    rows.push({
      name,
      dateStart,
      dateStop: parseDate(get(raw, 'dateStop')) ?? dateStart,
      spend,
      impressions,
      clicks,
      conversions,
      video3s,
      thruplays,
      frequency: parseNum(get(raw, 'frequency')),
    })
  }

  return { rows, skipped }
}

export function rowKey(r: Pick<TrackerRow, 'name' | 'dateStart' | 'dateStop'>): string {
  return `${r.name.trim().toLowerCase()}|${r.dateStart ?? ''}|${r.dateStop ?? ''}`
}

/** Serialise objects to CSV for pasting back into a Google Sheet. */
export function toCsv(rows: Record<string, string | number | null>[]): string {
  return Papa.unparse(rows)
}
