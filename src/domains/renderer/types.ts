import type { Mutation } from '../reconciler'

export interface ChangeRecord {
  change: Mutation
  before?: string
  after?: string
}

export interface ReconciliationMetrics {
  nodes: number
  comparisons: number
  mutations: number
  reused: number
}
