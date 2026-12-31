import { t } from '../../i18n'
import type { ChangeRecord } from '../../domains/renderer'
import { address } from '../../domains/visualizer'

function renderRecord({ change, before, after }: ChangeRecord) {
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
    const label = element === 'del' ? t('diff.before') : t('diff.after')
    line.setAttribute('aria-label', label + ' · ' + value)
    line.dataset.label = label
    line.textContent = value
    snippet.append(line)
  }
  const message = document.createElement('p')
  message.textContent = t(`diff.${change.type}`)
  row.append(heading, snippet, message)
  return row
}

export function showChanges(host: HTMLElement, records: readonly ChangeRecord[], initial: boolean) {
  if (!records.length) {
    host.textContent = initial
      ? t('diff.hint')
      : t('diff.empty')
    return
  }
  host.replaceChildren(...records.map(renderRecord))
  host.scrollTop = 0
}
