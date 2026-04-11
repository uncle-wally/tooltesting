'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { formatRelativeDate, getInitials } from '@/lib/utils'
import type { BriefComment, Profile } from '@/types'
import toast from 'react-hot-toast'

interface CommentThreadProps {
  briefId: string
  initialComments: BriefComment[]
  currentProfile: Profile
}

export function CommentThread({ briefId, initialComments, currentProfile }: CommentThreadProps) {
  const [comments, setComments] = useState(
    initialComments.filter((c) => !c.parent_id)
  )
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim()) return
    setSaving(true)

    const supabase = createClient()
    const { data, error } = await supabase
      .from('brief_comments')
      .insert({ brief_id: briefId, body, created_by: currentProfile.id })
      .select('*, creator:created_by(*)')
      .single()

    if (error) {
      toast.error(error.message)
    } else {
      setComments((c) => [...c, data as BriefComment])
      setBody('')
    }
    setSaving(false)
  }

  async function handleDelete(commentId: string) {
    const supabase = createClient()
    const { error } = await supabase.from('brief_comments').delete().eq('id', commentId)
    if (error) {
      toast.error(error.message)
    } else {
      setComments((c) => c.filter((cm) => cm.id !== commentId))
    }
  }

  return (
    <div className="space-y-4">
      {comments.length === 0 && (
        <p className="text-sm text-[var(--text-muted)]">No comments yet. Add feedback below.</p>
      )}

      {/* Comments */}
      <div className="space-y-3">
        {comments.map((comment) => {
          const creator = comment.creator
          const isOwn = comment.created_by === currentProfile.id
          return (
            <div key={comment.id} className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] text-xs font-semibold flex items-center justify-center shrink-0">
                {creator ? getInitials(creator.full_name) : '?'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-[var(--text-primary)]">
                    {creator?.full_name ?? 'Unknown'}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {formatRelativeDate(comment.created_at)}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                  {comment.body}
                </p>
              </div>
              {isOwn && (
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="shrink-0 text-[var(--text-muted)] hover:text-red-400 transition-colors self-start mt-0.5"
                  title="Delete comment"
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M3 4h10M6 4V2h4v2M5 4l.5 9h5L11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* Add comment */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="w-7 h-7 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] text-xs font-semibold flex items-center justify-center shrink-0">
          {getInitials(currentProfile.full_name)}
        </div>
        <div className="flex-1 flex flex-col gap-2">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Add a comment…"
            rows={2}
            className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] resize-none transition-colors"
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" variant="primary" loading={saving} disabled={!body.trim()}>
              Comment
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
