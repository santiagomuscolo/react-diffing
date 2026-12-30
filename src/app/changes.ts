import type { Snapshot } from '../domains/history'
import { address, describe } from '../domains/visualizer'

function renderRecord({ change, before, after }: Snapshot) {
  const row = document.createElement('article')
  const heading = document.createElement('div')
  const tag = document.createElement('b')
  tag.textContent = change.type
  tag.dataset.operation = change.type
  const path = document.createElement('code')
  path.textContent = address(change.path)
  heading.append(tag, path)
  const snippet = document.createElement('div')
  snippet.className = 'snippet'
  for (const [element, value] of [['del', before], ['ins', after]] as const) {
    if (value === undefined) continue
    const line = document.createElement(element)
    const label = element === 'del' ? 'Antes' : 'Después'
    line.setAttribute('aria-label', label + ' · ' + value)
    line.dataset.label = label
    line.textContent = value
    snippet.append(line)
  }
  const message = document.createElement('p')
  message.textContent = describe(change)
  row.append(heading, snippet, message)
  return row
}

export function showChanges(host: HTMLElement, records: readonly Snapshot[], initial: boolean) {
  if (!records.length) {
    host.textContent = initial
      ? 'Cambiá Pera por Manzana y fijate qué nodo se actualiza.'
      : 'El DOM no necesitó cambios.'
    return
  }
  host.replaceChildren(...records.map(renderRecord))
  host.scrollTop = 0
}
