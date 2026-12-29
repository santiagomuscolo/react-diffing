import type { DiffEvent, Mutation } from '../reconciler'
import type { VNode } from '../vdom'
import { matches } from './matches'
import { drawTree } from './drawTree'

export function bindBranches(host: HTMLElement, refresh: () => void, inspect: () => void) {
  let folded = new Set<string>()
  let redraw: () => void
  function toggle(event: Event) {
    const button = (event.target as Element).closest<SVGElement>('[data-fold]')
    if (!button) return
    event.preventDefault()
    const path = button.dataset.fold!
    if (!folded.delete(path)) folded.add(path)
    redraw()
    inspect()
    if (event.type === 'keydown') host.querySelector<SVGElement>(`[data-fold="${path}"]`)?.focus()
  }
  host.addEventListener('click', toggle)
  host.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') toggle(event)
  })
  return (tree: VNode, active: ReadonlyMap<string, Mutation['type']>, events: readonly DiffEvent[]) => {
    if (folded.size) {
      const paths = matches(events).toVirtual
      folded = new Set([...folded].map(path => paths.get(path)).filter(path => path !== undefined))
    }
    redraw = () => {
      drawTree(host, tree, active, folded)
      refresh()
    }
    redraw()
  }
}
