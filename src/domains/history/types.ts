import type { ChangeRecord, ReconciliationMetrics } from '../renderer'

export interface Snapshot {
  change: Pick<ChangeRecord['change'], 'type' | 'path'>
  before?: string
  after?: string
}

export interface HistoryEntry {
  records: Snapshot[]
  metrics: ReconciliationMetrics
}

export interface Session {
  source: string
  entries: HistoryEntry[]
}
