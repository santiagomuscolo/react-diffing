import type { Commit } from '../../domains/renderer'
import { showChanges } from './render'
import { showMetrics } from './metrics'

export function bindChanges(app: HTMLElement, showHint: boolean, signal: AbortSignal) {
  const changes = app.querySelector<HTMLElement>('#changes')!
  const metrics = app.querySelector<HTMLElement>('#metrics')!
  let records: Commit['records'] = []

  const render = () => showChanges(changes, records, showHint)
  app.addEventListener('languagechange', render, { signal })

  return (commit: Commit) => {
    records = commit.records
    if (records.length) showHint = false
    showMetrics(metrics, commit.metrics)
    render()
  }
}
