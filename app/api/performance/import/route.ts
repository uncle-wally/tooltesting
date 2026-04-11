import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { parsePerformanceCsv } from '@/lib/csv/parser'

export async function POST(request: Request) {
  const supabase = await createServiceClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const clientId = formData.get('clientId') as string | null

  if (!file || !clientId) {
    return NextResponse.json({ error: 'file and clientId are required' }, { status: 400 })
  }

  const csvText = await file.text()
  const records = parsePerformanceCsv(csvText, clientId)

  if (records.length === 0) {
    return NextResponse.json({ error: 'No records parsed from CSV' }, { status: 400 })
  }

  const { error, data } = await supabase
    .from('performance_records')
    .insert(records)
    .select('id')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ inserted: data?.length ?? records.length })
}
