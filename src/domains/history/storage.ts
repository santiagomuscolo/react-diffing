import { parse } from '../parser'
import { historyLimit, sessionKey } from './constants'
import type { HistoryEntry, Session, Snapshot } from './types'

const count = (n: number) => Number.isSafeInteger(n) && n >= 0

function validRecord({ change, before, after }: Snapshot) {
  return ['TEXT', 'MOVE', 'UPDATE', 'CREATE', 'REMOVE', 'REPLACE'].includes(change.type)
    && Array.isArray(change.path) && change.path.every(count)
    && [before, after].every(value => value === undefined || typeof value === 'string')
}

function validEntry({ records, metrics }: HistoryEntry) {
  return Array.isArray(records) && records.length > 0 && records.every(validRecord)
    && metrics.mutations === records.length
    && [metrics.nodes, metrics.comparisons, metrics.reused].every(count)
}

export function loadSession(fallback: string): Session {
  const session: Session = { source: fallback, entries: [] }
  try {
    const raw = sessionStorage.getItem(sessionKey)
    if (!raw) return session
    const saved = JSON.parse(raw)
    if (typeof saved.source !== 'string') return session
    parse(saved.source)
    session.source = saved.source
    if (Array.isArray(saved.entries) && saved.entries.length <= historyLimit && saved.entries.every(validEntry)) {
      session.entries = saved.entries
    }
  } catch { /* Unavailable or malformed session. */ }
  return session
}

export function saveSession(session: Session) {
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify(session))
  } catch {
    // Avoid restoring stale entries after a quota error.
    try { sessionStorage.removeItem(sessionKey) } catch { /* Storage disabled. */ }
  }
}
