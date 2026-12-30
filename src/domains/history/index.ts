import type { ChangeRecord, ReconciliationMetrics } from '../renderer'
import { historyLimit } from './constants'
import { loadSession, saveSession } from './storage'
export type { Snapshot, HistoryEntry } from './types'

export function createHistory(fallback: string) {
  const session = loadSession(fallback)
  return {
    source: session.source,
    entries: session.entries,
    remember(source: string) {
      if (session.source === source) return
      session.source = source
      saveSession(session)
    },
    record(records: ChangeRecord[], metrics: ReconciliationMetrics) {
      if (!records.length) return
      session.entries.unshift({
        metrics: { ...metrics },
        records: records.map(({ change, before, after }) => ({
          change: { type: change.type, path: [...change.path] }, before, after,
        })),
      })
      session.entries.splice(historyLimit)
      saveSession(session)
    },
    clear() {
      session.entries.length = 0
      saveSession(session)
    },
  }
}
