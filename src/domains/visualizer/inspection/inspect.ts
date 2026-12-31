import { t } from '../../../i18n'
import type { VNode } from '../../vdom'
import type { Pairing } from '../transitions/matches'
import { breadcrumbs } from './breadcrumbs'
import { bindNodeEvents } from './events'
import { followPin, selectionPaths, type Selection } from './selection'
import { trace } from './trace'

export function bindInspector(app: HTMLElement, highlight: (path?: string) => void, signal: AbortSignal) {
  const info = app.querySelector<HTMLElement>('#inspector')!
  const nav = info.querySelector('nav')!
  const close = info.querySelector('button')!
  const virtual = app.querySelector<HTMLElement>('#virtual')!
  const live = app.querySelector<HTMLElement>('#live')!

  let selected: Selection | undefined
  let pending: Pairing | undefined
  let tree: VNode
  let mounted: VNode
  let lines: Map<string, number>

  function clear() {
    app.querySelectorAll('.tree .inspected, .tree .route, .tree .ancestor')
      .forEach(el => el.classList.remove('inspected', 'route', 'ancestor', 'pinned'))
    info.hidden = true
    highlight()
  }

  function show() {
    clear()
    if (!selected) return
    const { path, side, pinned } = selected
    const { virtualPath, livePath } = selectionPaths(selected, pending)
    const details: string[] = []
    if (virtualPath === undefined) details.push(t('tree.remove'))
    else {
      if (trace(virtual, virtualPath, pinned)) details.push(t('tree.foldV'))
      highlight(virtualPath)
    }
    if (livePath === undefined) details.push(t('tree.insert'))
    else if (trace(live, livePath, pinned)) details.push(t('tree.foldD'))
    info.hidden = false
    close.hidden = !pinned
    const line = virtualPath === undefined ? undefined : lines.get(virtualPath)
    breadcrumbs(nav, side === 'live' ? mounted : tree, path, line, details, next => {
      selected = { side, path: next, pinned: true }
      show()
      nav.querySelector<HTMLButtonElement>('[aria-current]')?.focus({ preventScroll: true })
    })
  }

  function reset() {
    selected = undefined
    clear()
  }

  function select(side: Selection['side'], path: string, pinned: boolean) {
    const same = selected?.side === side && selected.path === path
    if (!pinned && (selected?.pinned || same)) return
    if (same && selected?.pinned) return reset()
    selected = { side, path, pinned }
    show()
  }

  for (const side of ['virtual', 'live'] as const) {
    const host = side === 'virtual' ? virtual : live
    bindNodeEvents(host, (path, pin) => select(side, path, pin), () => {
      if (!selected?.pinned) reset()
    })
  }
  close.onclick = reset
  app.addEventListener('keydown', event => { if (event.key === 'Escape') reset() }, { signal })

  return {
    fromCode(path: string | undefined, pin: boolean) {
      if (path !== undefined) select('virtual', path, pin)
      else if (selected && !selected.pinned) reset()
    },
    update(next: VNode, locations: Map<string, number>, pairs: Pairing | undefined, edits: Pairing) {
      selected = followPin(selected, pending, edits)
      clear()
      tree = next
      lines = locations
      pending = pairs
    },
    beforeCommit() {
      mounted = tree
      clear()
      if (pending && selected?.side === 'live') {
        const path = pending.toVirtual.get(selected.path)
        if (path === undefined) reset()
        else selected.path = path
      }
      pending = undefined
    },
    refresh: show,
  }
}
