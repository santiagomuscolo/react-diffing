import type { ReconciliationMetrics } from '../domains/renderer'
import { icon } from './icons'

const definitions = [
  ['nodes', 'tree', 'Nodos', 'Elementos y textos del DOM actual, incluso en ramas plegadas.'],
  ['comparisons', 'compare', 'Comparaciones', 'Pares de nodos que el algoritmo comparó en los dos árboles virtuales.'],
  ['mutations', 'activity', 'Mutaciones', 'Operaciones aplicadas al DOM. Insertar o reemplazar una rama completa cuenta como una.'],
  ['reused', 'reuse', 'Reutilizados', 'Nodos que conservaron su identidad en el DOM, incluso si cambiaron de posición o contenido.'],
] as const

export const metricsBar = `<dl id="metrics" aria-label="Métricas de reconciliación">${definitions.map(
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
