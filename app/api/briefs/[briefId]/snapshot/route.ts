import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ briefId: string }> }
) {
  const { briefId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const snapshot = await request.json()

  // Get next version number
  const { data: latestVersion } = await supabase
    .from('brief_versions')
    .select('version_num')
    .eq('brief_id', briefId)
    .order('version_num', { ascending: false })
    .limit(1)
    .single()

  const versionNum = (latestVersion?.version_num ?? 0) + 1

  const { error } = await supabase.from('brief_versions').insert({
    brief_id: briefId,
    version_num: versionNum,
    snapshot,
    created_by: user.id,
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ version_num: versionNum })
}
