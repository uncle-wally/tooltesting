import type { Metadata } from 'next'
import { Tracker } from './_components/Tracker'

export const metadata: Metadata = { title: 'Creative Tracker · Creative Command' }

export default function TrackerPage() {
  return <Tracker />
}
