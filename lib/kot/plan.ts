import type { KotExercise, KotSection } from '@/types/kot'

export const KOT_BACKWARD_WALK_ID = 'backward-walking'

export const KOT_SECTIONS: { id: KotSection; title: string; description: string }[] = [
  { id: 'A', title: 'Circulation & lower-leg prep', description: 'Get blood moving and prime the calves/shins.' },
  { id: 'B', title: 'Knee strength', description: 'The core ATG knee work — regress before you remove it.' },
  { id: 'C', title: 'Posterior chain & back', description: 'Back extension, hamstrings, and hips together.' },
  { id: 'D', title: 'Hips', description: 'Pigeon, piriformis, hip flexor.' },
  { id: 'E', title: 'Upper posterior chain', description: 'Wall pullover and trap-3.' },
  { id: 'F', title: 'Core & finisher', description: 'L-sit and the active couch stretch to close it out.' },
]

export const KOT_EXERCISES: KotExercise[] = [
  { id: KOT_BACKWARD_WALK_ID, num: 1, section: 'A', name: 'Backward Walking', sets: 1, repsOrTime: '5 min' },
  { id: 'tibialis-raise', num: 2, section: 'A', name: 'Tibialis Raise', sets: 1, repsOrTime: '25 reps' },
  { id: 'straight-leg-calf-raise', num: 3, section: 'A', name: 'Straight-Leg Calf Raise', sets: 1, repsOrTime: 'up to 25 reps' },
  { id: 'bent-leg-calf-raise', num: 4, section: 'A', name: 'Bent-Leg Calf Raise', sets: 1, repsOrTime: 'up to 25 reps' },

  { id: 'split-squat-stretch', num: 5, section: 'B', name: 'Split Squat Stretch (primer)', sets: 2, repsOrTime: '30 s / side' },
  { id: 'patrick-step-down', num: 6, section: 'B', name: 'Patrick Step-Down', sets: 2, repsOrTime: '25 reps / side' },
  {
    id: 'atg-split-squat',
    num: 7,
    section: 'B',
    name: 'ATG Split Squat',
    sets: 3,
    repsOrTime: 'up to 10 reps / side',
    note: 'Knee acting up? Regress before removing — reduce depth, hold support, or elevate the front foot. If it still bites, pull it and add 3–5 extra min of backward walking instead.',
  },

  { id: 'back-extension-progression', num: 8, section: 'C', name: 'Back Extension Progression', sets: 2, repsOrTime: '1 min' },
  { id: 'seated-goodmorning', num: 9, section: 'C', name: 'Seated Goodmorning', sets: 1, repsOrTime: '25 reps' },
  { id: 'ql-extension', num: 10, section: 'C', name: 'QL Extension', sets: 1, repsOrTime: '15 reps / side' },
  { id: 'elephant-walk', num: 11, section: 'C', name: 'Elephant Walk', sets: 1, repsOrTime: '20 reps / side' },
  { id: 'hamstring-stretch', num: 12, section: 'C', name: 'Hamstring Stretch (pulse)', sets: 1, repsOrTime: '15 reps / side' },
  { id: 'standing-pancake-pulse', num: 13, section: 'C', name: 'Standing Pancake Pulse', sets: 1, repsOrTime: '20 reps' },

  { id: 'pigeon', num: 14, section: 'D', name: 'Pigeon', sets: 1, repsOrTime: '20 reps / side' },
  { id: 'piriformis-pushup', num: 15, section: 'D', name: 'Piriformis Push-up', sets: 1, repsOrTime: '20 reps / side' },
  { id: 'hip-flexor-raise', num: 16, section: 'D', name: 'Hip Flexor Raise', sets: 1, repsOrTime: 'up to 25 reps / side' },

  { id: 'wall-pullover', num: 17, section: 'E', name: 'Wall Pullover', sets: 1, repsOrTime: '15 reps' },
  { id: 'trap-3-raise', num: 18, section: 'E', name: 'Trap-3 Raise', sets: 1, repsOrTime: '15 reps' },

  { id: 'l-sit', num: 19, section: 'F', name: 'L-Sit', sets: 1, repsOrTime: '20 reps or 20 s hold' },
  { id: 'active-couch-stretch', num: 20, section: 'F', name: 'Active Couch Stretch', sets: 1, repsOrTime: 'up to 45 s / side' },
]

// Pes anserine / medial-knee area — the PDF flags these as most likely to tug that spot.
export const KOT_WATCHED_EXERCISE_IDS = [
  'atg-split-squat',
  'patrick-step-down',
  'elephant-walk',
  'hamstring-stretch',
  'standing-pancake-pulse',
]

// Low-energy fallback: Backward Walking -> one knee-strength move -> Active Couch Stretch.
export const KOT_NON_NEGOTIABLE_IDS = [KOT_BACKWARD_WALK_ID, 'atg-split-squat', 'active-couch-stretch']

export function exercisesBySection(section: KotSection): KotExercise[] {
  return KOT_EXERCISES.filter((e) => e.section === section)
}
