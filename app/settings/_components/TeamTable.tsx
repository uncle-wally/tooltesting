'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { getInitials, formatDate } from '@/lib/utils'
import { ROLE_LABELS } from '@/types'
import type { Profile, UserRole } from '@/types'
import toast from 'react-hot-toast'

interface TeamTableProps {
  profiles: Profile[]
}

const ROLE_BADGE: Record<UserRole, string> = {
  admin: 'text-purple-400 bg-purple-900/50',
  strategist: 'text-blue-400 bg-blue-900/50',
  editor: 'text-teal-400 bg-teal-900/50',
  viewer: 'text-zinc-400 bg-zinc-800',
}

export function TeamTable({ profiles: initialProfiles }: TeamTableProps) {
  const [profiles, setProfiles] = useState(initialProfiles)

  async function handleRoleChange(profileId: string, newRole: UserRole) {
    const supabase = createClient()
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', profileId)

    if (error) {
      toast.error(error.message)
    } else {
      setProfiles((ps) => ps.map((p) => p.id === profileId ? { ...p, role: newRole } : p))
      toast.success('Role updated')
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border)] overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Member</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Role</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {profiles.map((profile) => (
            <tr key={profile.id} className="hover:bg-[var(--bg-elevated)] transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] text-xs font-semibold flex items-center justify-center shrink-0">
                    {getInitials(profile.full_name)}
                  </div>
                  <span className="font-medium text-[var(--text-primary)]">{profile.full_name}</span>
                </div>
              </td>
              <td className="px-4 py-3">
                <select
                  value={profile.role}
                  onChange={(e) => handleRoleChange(profile.id, e.target.value as UserRole)}
                  className="px-2.5 py-1 text-xs rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                >
                  {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                    <option key={role} value={role}>{ROLE_LABELS[role]}</option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3 text-[var(--text-muted)]">
                {formatDate(profile.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
