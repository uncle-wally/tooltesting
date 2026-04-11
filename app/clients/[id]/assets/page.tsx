import { createClient } from '@/lib/supabase/server'
import { AssetLibrary } from './_components/AssetLibrary'

export default async function AssetsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: assets }, { data: pairs }] = await Promise.all([
    supabase
      .from('assets')
      .select('*, video_clips(*)')
      .eq('client_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('image_pairs')
      .select('*, before_asset:before_asset_id(*), after_asset:after_asset_id(*)')
      .eq('client_id', id)
      .order('created_at', { ascending: false }),
  ])

  return <AssetLibrary clientId={id} assets={assets ?? []} pairs={pairs ?? []} />
}
