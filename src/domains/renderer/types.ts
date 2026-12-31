import type { Mutation } from '../reconciler'

export interface ChangeRecord {
  change: Pick<Mutation, 'type' | 'path'>
  before?: string
  after?: string
}

export interface ReconciliationMetrics {
  nodes: number
  comparisons: number
  mutations: number
  reused: number
}

export interface Commit {
  records: readonly ChangeRecord[]
  metrics: ReconciliationMetrics
}
