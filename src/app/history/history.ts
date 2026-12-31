import { t } from '../../i18n'
import type { createHistory, HistoryEntry } from '../../domains/history'
import { showChanges } from '../changes/render'
import { summary } from './format'

function makeRow(entry: HistoryEntry) {
  const row = document.createElement('details')
  const heading = document.createElement('summary')
  heading.textContent = summary(entry)
  const diff = document.createElement('div')
  showChanges(diff, entry.records, false)
  const stats = document.createElement('footer')
  const { nodes, comparisons, mutations, reused } = entry.metrics
  stats.textContent = `${t('metrics.nodes')} ${nodes} · ${t('metrics.comparisons')} ${comparisons} · ${t('metrics.mutations')} ${mutations} · ${t('metrics.reused')} ${reused}`
  row.append(heading, diff, stats)
  return row
}

export function bindHistory(app: HTMLElement, history: ReturnType<typeof createHistory>, signal: AbortSignal) {
  const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
  const panel = get('history')
  const clear = get('clear-history')
  const tabs = [get('latest-tab'), get('history-tab')]
  const rows = new Map<HistoryEntry, HTMLDetailsElement>()

  function refresh() {
    const entries = history.entries
    get('history-count').textContent = String(entries.length)
    clear.hidden = panel.hidden || !entries.length
    for (const [entry, row] of rows) {
      if (entries.includes(entry)) continue
      row.remove()
      rows.delete(entry)
    }
    if (!entries.length) {
      panel.textContent = t('history.empty')
      return
    }
    if (panel.hidden) return
    if (!rows.size) panel.replaceChildren()
    for (const entry of [...entries].reverse()) {
      if (rows.has(entry)) continue
      const row = makeRow(entry)
      rows.set(entry, row)
      panel.prepend(row)
    }
  }

  app.addEventListener('languagechange', () => {
    for (const [entry, row] of rows) {
      row.replaceChildren(...makeRow(entry).childNodes)
    }
    refresh()
  }, { signal })

  tabs.forEach((tab, index) => {
    tab.onclick = () => {
      tabs.forEach(item => {
        item.setAttribute('aria-selected', String(item === tab))
        item.tabIndex = item === tab ? 0 : -1
      })
      panel.hidden = index === 0
      get('changes').hidden = get('metrics').hidden = !panel.hidden
      refresh()
    }
    tab.onkeydown = event => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const next = tabs[event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index]
      next.focus()
      next.click()
    }
  })
  clear.onclick = () => {
    history.clear()
    refresh()
    tabs[1].focus()
  }
  refresh()
  return refresh
}
