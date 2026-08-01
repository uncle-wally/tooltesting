export type KotSection = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export interface KotExercise {
  id: string
  num: number
  section: KotSection
  name: string
  sets: number
  repsOrTime: string
  note?: string
}

export interface KotExerciseEntry {
  done: boolean
  actual?: string
  painDuring?: number
  painAfter?: number
}

export interface KotBackwardWalkEntry extends KotExerciseEntry {
  timeMin?: number
  distance?: number
  distanceUnit?: 'mi' | 'km'
}

export interface KotSession {
  id: string
  date: string
  entries: Record<string, KotExerciseEntry>
  backwardWalk?: KotBackwardWalkEntry
  note?: string
}
