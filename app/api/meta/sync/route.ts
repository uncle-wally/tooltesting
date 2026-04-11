import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { fetchAdInsights } from '@/lib/meta/api'

export async function POST(request: Request) {
  const supabase = await createServiceClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { clientId, datePreset } = await request.json()
  if (!clientId) {
    return NextResponse.json({ error: 'clientId is required' }, { status: 400 })
  }

  // Fetch client
  const { data: client } = await supabase
    .from('clients')
    .select('meta_ad_account_id')
    .eq('id', clientId)
    .single()

  if (!client?.meta_ad_account_id) {
    return NextResponse.json({ error: 'No Meta ad account configured for this client' }, { status: 400 })
  }

  // Get Meta API token from api_keys table
  const { data: keyRecord } = await supabase
    .from('api_keys')
    .select('value')
    .eq('key_type', 'meta_api_token')
    .limit(1)
    .single()

  if (!keyRecord) {
    return NextResponse.json({ error: 'No Meta API token configured. Add one in Settings.' }, { status: 400 })
  }

  try {
    const insights = await fetchAdInsights(
      client.meta_ad_account_id,
      keyRecord.value,
      datePreset ?? 'last_30d'
    )

    if (insights.length === 0) {
      return NextResponse.json({ inserted: 0 })
    }

    const records = insights.map((insight) => ({
      client_id: clientId,
      meta_ad_id: insight.meta_ad_id,
      ad_name: insight.ad_name,
      date_start: insight.date_start,
      date_stop: insight.date_stop,
      impressions: insight.impressions,
      reach: insight.reach,
      frequency: insight.frequency,
      spend: insight.spend,
      clicks: insight.clicks,
      ctr: insight.ctr,
      cpc: insight.cpc,
      cpm: insight.cpm,
      conversions: insight.conversions,
      cost_per_conversion: insight.cost_per_conversion,
      roas: insight.roas,
      video_views: insight.video_views,
      video_p25_watched: insight.video_p25_watched,
      video_p50_watched: insight.video_p50_watched,
      video_p75_watched: insight.video_p75_watched,
      video_p100_watched: insight.video_p100_watched,
      thruplay_watched: insight.thruplay_watched,
      source: 'meta_api' as const,
    }))

    const { error, data } = await supabase
      .from('performance_records')
      .insert(records)
      .select('id')

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ inserted: data?.length ?? records.length })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Meta API request failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
