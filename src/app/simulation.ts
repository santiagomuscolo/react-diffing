import type { ParsedDocument } from '../domains/parser'
import { planUpdate } from '../domains/reconciler'
import { readDom, reconcileDom, type Commit } from '../domains/renderer'
import type { VNode } from '../domains/vdom'
import type { bindVisualizer } from '../domains/visualizer'
import { DOM_DELAY_MS } from './constants'

export function createSimulation(
  dom: HTMLElement,
  visualizer: ReturnType<typeof bindVisualizer>,
  onCommit: (commit: Commit) => void,
) {
  let mounted: VNode | undefined
  let draft: VNode | undefined
  let pending: ReturnType<typeof setTimeout> | undefined

  function update({ tree, lines }: ParsedDocument, synced: () => void) {
    clearTimeout(pending)
    const plan = planUpdate(mounted, draft, tree)
    draft = tree
    const present = visualizer.preview(tree, lines, plan, DOM_DELAY_MS)

    function commit() {
      const result = reconcileDom(dom, plan, mounted, tree)
      mounted = tree
      present(readDom(dom.firstChild!))
      onCommit(result)
      synced()
    }

    if (!plan.changes.length) return commit()
    pending = setTimeout(commit, DOM_DELAY_MS)
  }

  function reset() {
    clearTimeout(pending)
    mounted = undefined
    draft = undefined
  }

  return { update, reset, dispose: () => clearTimeout(pending) }
}
