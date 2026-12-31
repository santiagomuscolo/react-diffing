import { plural } from '../../i18n'
import type { HistoryEntry } from '../../domains/history'

export function summary({ records, metrics }: HistoryEntry) {
  const type = records[0].change.type
  const group = records.every(record => record.change.type === type) ? type : 'mixed'
  return plural(group, records.length) + ' · ' + plural('reused', metrics.reused)
}

