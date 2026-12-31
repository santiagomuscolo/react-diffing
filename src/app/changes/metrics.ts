import type { ReconciliationMetrics } from '../../domains/renderer'
import { icon } from '../icons'

const definitions = [
  ['nodes', 'tree', '{{metrics.nodes}}', '{{metrics.nodesHint}}'],
  ['comparisons', 'compare', '{{metrics.comparisons}}', '{{metrics.comparisonsHint}}'],
  ['mutations', 'activity', '{{metrics.mutations}}', '{{metrics.mutationsHint}}'],
  ['reused', 'reuse', '{{metrics.reused}}', '{{metrics.reusedHint}}'],
] as const

export const metricsBar = `<dl id="metrics" aria-label="{{metrics.title}}">${definitions.map(
  ([id, symbol, label, hint]) => `<div tabindex="0" aria-describedby="hint-${id}">
    <dt>${icon(symbol)}${label}</dt><dd><strong id="metric-${id}">0</strong></dd>
    <dd role="tooltip" id="hint-${id}">${hint}</dd>
  </div>`
).join('')}</dl>`

export function showMetrics(host: HTMLElement, metrics: ReconciliationMetrics) {
  for (const [id] of definitions) {
    host.querySelector('#metric-' + id)!.textContent = String(metrics[id])
  }
}
