import type { Commit } from '../renderer'

export interface Session {
  source: string
  entries: Commit[]
}
