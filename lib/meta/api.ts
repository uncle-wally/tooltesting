const META_API_VERSION = 'v19.0'
const META_API_BASE = `https://graph.facebook.com/${META_API_VERSION}`

const INSIGHTS_FIELDS = [
  'ad_id',
  'ad_name',
  'impressions',
  'reach',
  'frequency',
  'spend',
  'clicks',
  'ctr',
  'cpc',
  'cpm',
  'actions',
  'cost_per_action_type',
  'purchase_roas',
  'video_3_sec_watched_actions',
  'video_p25_watched_actions',
  'video_p50_watched_actions',
  'video_p75_watched_actions',
  'video_p100_watched_actions',
  'video_thruplay_watched_actions',
].join(',')

export interface MetaInsightRecord {
  meta_ad_id: string
  ad_name: string | null
  date_start: string
  date_stop: string
  impressions: number
  reach: number
  frequency: number
  spend: number
  clicks: number
  ctr: number
  cpc: number
  cpm: number
  conversions: number
  cost_per_conversion: number
  roas: number
  video_views: number
  video_p25_watched: number
  video_p50_watched: number
  video_p75_watched: number
  video_p100_watched: number
  thruplay_watched: number
}

function extractAction(actions: Array<{ action_type: string; value: string }> | undefined, type: string): number {
  if (!actions) return 0
  const found = actions.find((a) => a.action_type === type)
  return found ? parseFloat(found.value) || 0 : 0
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseInsight(row: any): MetaInsightRecord {
  return {
    meta_ad_id: row.ad_id ?? '',
    ad_name: row.ad_name ?? null,
    date_start: row.date_start ?? '',
    date_stop: row.date_stop ?? '',
    impressions: parseInt(row.impressions) || 0,
    reach: parseInt(row.reach) || 0,
    frequency: parseFloat(row.frequency) || 0,
    spend: parseFloat(row.spend) || 0,
    clicks: parseInt(row.clicks) || 0,
    ctr: parseFloat(row.ctr) || 0,
    cpc: parseFloat(row.cpc) || 0,
    cpm: parseFloat(row.cpm) || 0,
    conversions: extractAction(row.actions, 'offsite_conversion.fb_pixel_purchase'),
    cost_per_conversion: extractAction(row.cost_per_action_type, 'offsite_conversion.fb_pixel_purchase'),
    roas: row.purchase_roas?.[0]?.value ? parseFloat(row.purchase_roas[0].value) : 0,
    video_views: extractAction(row.video_3_sec_watched_actions, 'video_view'),
    video_p25_watched: extractAction(row.video_p25_watched_actions, 'video_view'),
    video_p50_watched: extractAction(row.video_p50_watched_actions, 'video_view'),
    video_p75_watched: extractAction(row.video_p75_watched_actions, 'video_view'),
    video_p100_watched: extractAction(row.video_p100_watched_actions, 'video_view'),
    thruplay_watched: extractAction(row.video_thruplay_watched_actions, 'video_view'),
  }
}

export async function fetchAdInsights(
  adAccountId: string,
  accessToken: string,
  datePreset: string = 'last_30d'
): Promise<MetaInsightRecord[]> {
  const params = new URLSearchParams({
    level: 'ad',
    fields: INSIGHTS_FIELDS,
    date_preset: datePreset,
    limit: '500',
    access_token: accessToken,
  })

  const url = `${META_API_BASE}/${adAccountId}/insights?${params}`
  const res = await fetch(url)
  const json = await res.json()

  if (json.error) {
    throw new Error(`Meta API error: ${json.error.message}`)
  }

  const records: MetaInsightRecord[] = (json.data ?? []).map(parseInsight)

  // Handle pagination
  let nextUrl = json.paging?.next
  while (nextUrl) {
    const nextRes = await fetch(nextUrl)
    const nextJson = await nextRes.json()
    if (nextJson.error) break
    records.push(...(nextJson.data ?? []).map(parseInsight))
    nextUrl = nextJson.paging?.next
  }

  return records
}
