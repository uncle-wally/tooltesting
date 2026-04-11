import Papa from 'papaparse'
import type { PerformanceRecord } from '@/types'

export interface CsvRow {
  [key: string]: string
}

const COLUMN_MAP: Record<string, keyof PerformanceRecord> = {
  'ad name': 'ad_name',
  'campaign name': 'ad_name',
  'date start': 'date_start',
  'date stop': 'date_stop',
  'reporting starts': 'date_start',
  'reporting ends': 'date_stop',
  'impressions': 'impressions',
  'reach': 'reach',
  'frequency': 'frequency',
  'amount spent': 'spend',
  'spend': 'spend',
  'link clicks': 'clicks',
  'clicks (all)': 'clicks',
  'ctr (link click-through rate)': 'ctr',
  'ctr (all)': 'ctr',
  'cpc (cost per link click)': 'cpc',
  'cpc (all)': 'cpc',
  'cpm (cost per 1,000 impressions)': 'cpm',
  'cost per result': 'cost_per_conversion',
  'results': 'conversions',
  'purchases roas': 'roas',
  'website purchase roas': 'roas',
  '3-second video plays': 'video_views',
  'video plays at 25%': 'video_p25_watched',
  'video plays at 50%': 'video_p50_watched',
  'video plays at 75%': 'video_p75_watched',
  'video plays at 100%': 'video_p100_watched',
  'thruplays': 'thruplay_watched',
}

function normalizeHeader(h: string): string {
  return h.toLowerCase().trim().replace(/\s+/g, ' ')
}

function parseNum(v: string | undefined): number {
  if (!v) return 0
  const n = parseFloat(v.replace(/[,$%]/g, ''))
  return isNaN(n) ? 0 : n
}

function parseDate(v: string | undefined): string {
  if (!v) return new Date().toISOString().split('T')[0]
  // Accept MM/DD/YYYY or YYYY-MM-DD
  const parts = v.trim().split('/')
  if (parts.length === 3) {
    const [m, d, y] = parts
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }
  return v.trim()
}

export function parsePerformanceCsv(
  csvText: string,
  clientId: string
): Omit<PerformanceRecord, 'id' | 'imported_at'>[] {
  const { data, errors } = Papa.parse<CsvRow>(csvText, {
    header: true,
    skipEmptyLines: true,
  })

  if (errors.length > 0) {
    console.warn('CSV parse warnings:', errors)
  }

  const headers = data[0] ? Object.keys(data[0]) : []
  const headerMapping: Record<string, keyof PerformanceRecord> = {}

  for (const header of headers) {
    const normalized = normalizeHeader(header)
    const mapped = COLUMN_MAP[normalized]
    if (mapped) {
      headerMapping[header] = mapped
    }
  }

  return data.map((row) => {
    const record: Partial<PerformanceRecord> = {
      client_id: clientId,
      source: 'csv',
    }

    for (const [header, field] of Object.entries(headerMapping)) {
      const val = row[header]
      switch (field) {
        case 'ad_name':
          record.ad_name = val ?? null
          break
        case 'date_start':
          record.date_start = parseDate(val)
          break
        case 'date_stop':
          record.date_stop = parseDate(val)
          break
        case 'impressions':
          record.impressions = Math.round(parseNum(val))
          break
        case 'reach':
          record.reach = Math.round(parseNum(val))
          break
        case 'frequency':
          record.frequency = parseNum(val)
          break
        case 'spend':
          record.spend = parseNum(val)
          break
        case 'clicks':
          record.clicks = Math.round(parseNum(val))
          break
        case 'ctr':
          record.ctr = parseNum(val)
          break
        case 'cpc':
          record.cpc = parseNum(val)
          break
        case 'cpm':
          record.cpm = parseNum(val)
          break
        case 'conversions':
          record.conversions = Math.round(parseNum(val))
          break
        case 'cost_per_conversion':
          record.cost_per_conversion = parseNum(val)
          break
        case 'roas':
          record.roas = parseNum(val)
          break
        case 'video_views':
          record.video_views = Math.round(parseNum(val))
          break
        case 'video_p25_watched':
          record.video_p25_watched = Math.round(parseNum(val))
          break
        case 'video_p50_watched':
          record.video_p50_watched = Math.round(parseNum(val))
          break
        case 'video_p75_watched':
          record.video_p75_watched = Math.round(parseNum(val))
          break
        case 'video_p100_watched':
          record.video_p100_watched = Math.round(parseNum(val))
          break
        case 'thruplay_watched':
          record.thruplay_watched = Math.round(parseNum(val))
          break
      }
    }

    // Defaults
    record.date_start = record.date_start ?? new Date().toISOString().split('T')[0]
    record.date_stop = record.date_stop ?? record.date_start
    record.impressions = record.impressions ?? 0
    record.reach = record.reach ?? 0
    record.frequency = record.frequency ?? 0
    record.spend = record.spend ?? 0
    record.clicks = record.clicks ?? 0
    record.ctr = record.ctr ?? 0
    record.cpc = record.cpc ?? 0
    record.cpm = record.cpm ?? 0
    record.conversions = record.conversions ?? 0
    record.cost_per_conversion = record.cost_per_conversion ?? 0
    record.roas = record.roas ?? 0
    record.video_views = record.video_views ?? 0
    record.video_p25_watched = record.video_p25_watched ?? 0
    record.video_p50_watched = record.video_p50_watched ?? 0
    record.video_p75_watched = record.video_p75_watched ?? 0
    record.video_p100_watched = record.video_p100_watched ?? 0
    record.thruplay_watched = record.thruplay_watched ?? 0

    return record as Omit<PerformanceRecord, 'id' | 'imported_at'>
  })
}
