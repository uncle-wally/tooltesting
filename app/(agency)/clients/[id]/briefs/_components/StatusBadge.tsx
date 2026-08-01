import { BRIEF_STATUS_LABELS, BRIEF_STATUS_COLORS } from '@/types'
import type { BriefStatus } from '@/types'

export function StatusBadge({ status }: { status: BriefStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${BRIEF_STATUS_COLORS[status]}`}>
      {BRIEF_STATUS_LABELS[status]}
    </span>
  )
}
