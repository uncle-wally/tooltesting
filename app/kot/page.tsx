'use client'

import { useMemo } from 'react'
import { format } from 'date-fns'
import { useKotStore } from '@/store/kot'
import { useHasMounted } from './_lib/useHasMounted'
import { KotTodayForm } from './_components/KotTodayForm'

export default function KotTodayPage() {
  const todayId = useMemo(() => format(new Date(), 'yyyy-MM-dd'), [])
  const mounted = useHasMounted()
  const session = useKotStore((s) => s.sessions.find((x) => x.id === todayId))

  if (!mounted) return null

  return <KotTodayForm key={todayId} todayId={todayId} session={session} />
}
