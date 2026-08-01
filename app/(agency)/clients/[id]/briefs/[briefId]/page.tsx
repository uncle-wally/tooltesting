import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { BriefForm } from '../_components/BriefForm'
import { StatusBadge } from '../_components/StatusBadge'
import { VersionHistory } from '../_components/VersionHistory'
import { CommentThread } from '../_components/CommentThread'
import { formatDate } from '@/lib/utils'
import type { Profile } from '@/types'

export default async function BriefDetailPage({
  params,
}: {
  params: Promise<{ id: string; briefId: string }>
}) {
  const { id, briefId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const [
    { data: brief },
    { data: assets },
    { data: profiles },
    { data: briefAssets },
    { data: versions },
    { data: comments },
    { data: currentProfile },
  ] = await Promise.all([
    supabase.from('briefs').select('*').eq('id', briefId).single(),
    supabase.from('assets').select('*').eq('client_id', id).order('name'),
    supabase.from('profiles').select('id, full_name, role').order('full_name'),
    supabase.from('brief_assets').select('asset_id').eq('brief_id', briefId),
    supabase.from('brief_versions').select('*').eq('brief_id', briefId).order('version_num', { ascending: false }),
    supabase.from('brief_comments').select('*, creator:created_by(*)').eq('brief_id', briefId).order('created_at'),
    user ? supabase.from('profiles').select('*').eq('id', user.id).single() : { data: null },
  ])

  if (!brief) notFound()

  const linkedAssetIds = briefAssets?.map((ba) => ba.asset_id) ?? []
  const allProfiles = profiles as Array<Pick<Profile, 'id' | 'full_name' | 'role'>>

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Brief header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
            <Link href={`/clients/${id}/briefs`} className="hover:text-[var(--accent)]">Briefs</Link>
            <span>›</span>
            <span>{brief.title}</span>
          </div>
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{brief.title}</h2>
            <StatusBadge status={brief.status} />
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Updated {formatDate(brief.updated_at)} · Created {formatDate(brief.created_at)}
          </p>
        </div>
      </div>

      {/* Form (edit mode) */}
      <BriefForm
        clientId={id}
        brief={brief}
        assets={assets ?? []}
        profiles={allProfiles}
        linkedAssetIds={linkedAssetIds}
      />

      {/* Version History */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h3 className="text-sm font-medium text-[var(--text-primary)]">Version History</h3>
        </div>
        <div className="p-4">
          <VersionHistory versions={versions ?? []} profiles={(profiles as Profile[]) ?? []} />
        </div>
      </section>

      {/* Comments */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h3 className="text-sm font-medium text-[var(--text-primary)]">
            Comments
            {comments && comments.length > 0 && (
              <span className="ml-2 text-xs text-[var(--text-muted)]">{comments.length}</span>
            )}
          </h3>
        </div>
        <div className="p-4">
          {currentProfile ? (
            <CommentThread
              briefId={briefId}
              initialComments={comments ?? []}
              currentProfile={currentProfile as Profile}
            />
          ) : (
            <p className="text-sm text-[var(--text-muted)]">Sign in to leave comments.</p>
          )}
        </div>
      </section>
    </div>
  )
}
