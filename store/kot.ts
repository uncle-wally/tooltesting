'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { KotSession } from '@/types/kot'

interface KotState {
  sessions: KotSession[]
  upsertSession: (session: KotSession) => void
  deleteSession: (id: string) => void
}

export const useKotStore = create<KotState>()(
  persist(
    (set) => ({
      sessions: [],
      upsertSession: (session) =>
        set((s) => {
          const idx = s.sessions.findIndex((x) => x.id === session.id)
          if (idx === -1) return { sessions: [session, ...s.sessions] }
          const next = [...s.sessions]
          next[idx] = session
          return { sessions: next }
        }),
      deleteSession: (id) =>
        set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),
    }),
    { name: 'kot-sessions' }
  )
)
