export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'admin' | 'strategist' | 'editor' | 'viewer'
export type ClientStatus = 'active' | 'paused' | 'archived'
export type AssetType = 'video' | 'image'
export type BriefStatus = 'draft' | 'in_review' | 'approved' | 'in_production' | 'live'
export type AdFormat = 'single_image' | 'carousel' | 'video' | 'slideshow'
export type PerformanceSource = 'meta_api' | 'csv'

export interface Profile {
  id: string
  full_name: string
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface Client {
  id: string
  name: string
  logo_url: string | null
  industry: string | null
  drive_folder_id: string | null
  meta_ad_account_id: string | null
  status: ClientStatus
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Asset {
  id: string
  client_id: string
  type: AssetType
  name: string
  drive_file_id: string
  drive_url: string | null
  thumbnail_url: string | null
  tags: string[]
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface VideoClip {
  id: string
  asset_id: string
  label: string
  start_time_s: number
  end_time_s: number
  notes: string | null
  tags: string[]
  created_at: string
}

export interface ImagePair {
  id: string
  client_id: string
  label: string | null
  before_asset_id: string
  after_asset_id: string
  created_by: string | null
  created_at: string
  before_asset?: Asset
  after_asset?: Asset
}

export interface Brief {
  id: string
  client_id: string
  title: string
  objective: string | null
  target_audience: string | null
  hook_ideas: string | null
  body_copy: string | null
  cta: string | null
  ad_format: AdFormat | null
  status: BriefStatus
  created_by: string | null
  assigned_to: string | null
  due_date: string | null
  created_at: string
  updated_at: string
  // joined
  creator?: Profile
  assignee?: Profile
  client?: Client
}

export interface BriefAsset {
  id: string
  brief_id: string
  asset_id: string
  sort_order: number
  asset?: Asset
}

export interface BriefVersion {
  id: string
  brief_id: string
  version_num: number
  snapshot: Json
  created_by: string | null
  created_at: string
  creator?: Profile
}

export interface BriefComment {
  id: string
  brief_id: string
  parent_id: string | null
  body: string
  created_by: string | null
  created_at: string
  updated_at: string
  creator?: Profile
  replies?: BriefComment[]
}

export interface PerformanceRecord {
  id: string
  client_id: string
  asset_id: string | null
  meta_ad_id: string | null
  ad_name: string | null
  date_start: string
  date_stop: string
  impressions: number
  reach: number
  frequency: number
  spend: number
  clicks: number
  ctr: number
  cpc: number
  cpm: number
  conversions: number
  cost_per_conversion: number
  roas: number
  video_views: number
  video_p25_watched: number
  video_p50_watched: number
  video_p75_watched: number
  video_p100_watched: number
  thruplay_watched: number
  source: PerformanceSource
  imported_at: string
}

export interface ApiKey {
  id: string
  name: string
  key_type: 'meta_api_token'
  value: string
  created_by: string | null
  created_at: string
}
