import type { Commit } from '../renderer'
import { historyLimit } from './constants'
import { loadSession, saveSession } from './storage'
export type { Commit as HistoryEntry } from '../renderer'

export function createHistory(fallback: string) {
  const session = loadSession(fallback)
  return {
    get source() { return session.source },
    entries: session.entries,
    remember(source: string) {
      if (session.source === source) return
      session.source = source
      saveSession(session)
    },
    record(commit: Commit) {
      if (!commit.records.length) return
      session.entries.unshift(commit)
      session.entries.splice(historyLimit)
      saveSession(session)
    },
    clear() {
      session.entries.length = 0
      saveSession(session)
    },
  }
}
