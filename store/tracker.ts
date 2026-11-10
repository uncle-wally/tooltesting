'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { rowKey } from '@/lib/tracker/csv'
import { DEFAULT_SETTINGS, buildCreatives, generateIdeas, taskKey } from '@/lib/tracker/engine'
import type { Creative, Idea, TaskStatus, TrackerRow, TrackerSettings, TrackerTask } from '@/lib/tracker/types'

interface TrackerState {
  rows: TrackerRow[]
  settings: TrackerSettings
  tasks: TrackerTask[]
  /** Keys of auto-generated tasks the user deleted, so they are not recreated. */
  dismissed: string[]

  importRows: (rows: TrackerRow[]) => { added: number; updated: number; newTasks: number }
  updateSettings: (patch: Partial<TrackerSettings>) => void
  /** Create the top-priority task for every creative that needs action. Returns how many were added. */
  syncTasks: () => number
  addTask: (creative: Creative, idea: Idea, source: TrackerTask['source']) => boolean
  setTaskStatus: (id: string, status: TaskStatus) => void
  removeTask: (id: string) => void
  clearAll: () => void
}

function makeTask(creative: Creative, idea: Idea, source: TrackerTask['source']): TrackerTask {
  return {
    id: crypto.randomUUID(),
    key: taskKey(creative.id, idea.key),
    creativeId: creative.id,
    creativeName: creative.name,
    type: idea.type,
    title: idea.title,
    detail: idea.why,
    status: 'todo',
    source,
    createdAt: new Date().toISOString(),
  }
}

export const useTrackerStore = create<TrackerState>()(
  persist(
    (set, get) => ({
      rows: [],
      settings: DEFAULT_SETTINGS,
      tasks: [],
      dismissed: [],

      importRows: (incoming) => {
        const byKey = new Map(get().rows.map((r) => [rowKey(r), r]))
        let added = 0
        let updated = 0
        for (const r of incoming) {
          if (byKey.has(rowKey(r))) updated++
          else added++
          byKey.set(rowKey(r), r)
        }
        set({ rows: [...byKey.values()] })
        return { added, updated, newTasks: get().syncTasks() }
      },

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      syncTasks: () => {
        const { rows, settings, tasks, dismissed } = get()
        const existing = new Set([...tasks.map((t) => t.key), ...dismissed])
        const fresh: TrackerTask[] = []
        for (const creative of buildCreatives(rows, settings)) {
          if (creative.status === 'testing') continue
          for (const idea of generateIdeas(creative).filter((i) => i.priority === 1)) {
            const key = taskKey(creative.id, idea.key)
            if (existing.has(key)) continue
            existing.add(key)
            fresh.push(makeTask(creative, idea, 'rule'))
          }
        }
        if (fresh.length) set({ tasks: [...fresh, ...tasks] })
        return fresh.length
      },

      addTask: (creative, idea, source) => {
        const key = taskKey(creative.id, idea.key)
        if (get().tasks.some((t) => t.key === key)) return false
        set((s) => ({ tasks: [makeTask(creative, idea, source), ...s.tasks] }))
        return true
      },

      setTaskStatus: (id, status) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)) })),

      removeTask: (id) =>
        set((s) => {
          const task = s.tasks.find((t) => t.id === id)
          return {
            tasks: s.tasks.filter((t) => t.id !== id),
            dismissed: task ? [...s.dismissed, task.key] : s.dismissed,
          }
        }),

      clearAll: () => set({ rows: [], tasks: [], dismissed: [] }),
    }),
    {
      name: 'cc-tracker',
      partialize: ({ rows, settings, tasks, dismissed }) => ({ rows, settings, tasks, dismissed }),
    }
  )
)
