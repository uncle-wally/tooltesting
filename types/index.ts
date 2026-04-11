export * from './database'

export const BRIEF_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  in_review: 'In Review',
  approved: 'Approved',
  in_production: 'In Production',
  live: 'Live',
}

export const BRIEF_STATUS_COLORS: Record<string, string> = {
  draft: 'bg-zinc-700 text-zinc-300',
  in_review: 'bg-amber-900/60 text-amber-300',
  approved: 'bg-emerald-900/60 text-emerald-300',
  in_production: 'bg-blue-900/60 text-blue-300',
  live: 'bg-purple-900/60 text-purple-300',
}

export const AD_FORMAT_LABELS: Record<string, string> = {
  single_image: 'Single Image',
  carousel: 'Carousel',
  video: 'Video',
  slideshow: 'Slideshow',
}

export const INDUSTRIES = [
  'Roofing',
  'Windows',
  'HVAC',
  'Siding',
  'Gutters',
  'Doors',
  'Bathroom Remodel',
  'Kitchen Remodel',
  'Flooring',
  'Painting',
  'Landscaping',
  'Plumbing',
  'Electrical',
  'Other',
]

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  strategist: 'Strategist',
  editor: 'Editor',
  viewer: 'Viewer',
}
