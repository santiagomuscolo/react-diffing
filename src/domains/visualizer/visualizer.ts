import type { UpdatePlan } from '../reconciler'
import type { VNode } from '../vdom'
import { bindCanvases } from './canvas/canvases'
import { bindInspector } from './inspection/inspect'
import { bindBranches } from './tree/branches'
import { translateFolds } from './tree/drawTree'
import { capture } from './transitions/animate'
import { changedPaths } from './transitions/changedPaths'
import { matches } from './transitions/matches'
import { connect } from './transitions/transfer'

export function bindVisualizer(app: HTMLElement, highlight: (path?: string) => void, signal: AbortSignal) {
  const panels = app.querySelector<HTMLElement>('.trees')!
  const virtual = panels.querySelector<HTMLElement>('#virtual')!
  const live = panels.querySelector<HTMLElement>('#live')!
  const canvases = bindCanvases(app, signal)
  const inspector = bindInspector(app, highlight, signal)
  const drawVirtual = bindBranches(virtual, canvases.virtual.refresh, inspector.refresh)
  const drawLive = bindBranches(live, canvases.live.refresh, inspector.refresh)

  const disconnect = () => panels.querySelector('.transfer')?.remove()
  panels.addEventListener('scroll', disconnect, true)
  panels.addEventListener('click', disconnect)
  app.addEventListener('languagechange', () => {
    inspector.refresh()
    translateFolds(panels)
  }, { signal })

  function preview(tree: VNode, lines: Map<string, number>, plan: UpdatePlan, delay: number) {
    disconnect()
    const { changes, events, virtualEvents } = plan
    const active = changedPaths(changes)
    const pairs = matches(events)
    const edits = virtualEvents === events ? pairs : matches(virtualEvents)
    inspector.update(tree, lines, changes.length ? pairs : undefined, edits)
    const animate = capture(virtual, virtualEvents, edits)
    drawVirtual(tree, active, edits)
    inspector.refresh()
    if (changes.length) {
      connect(panels, active, pairs.toLive, delay)
      live.setAttribute('aria-busy', 'true')
    }
    animate?.()

    return function present(liveTree: VNode) {
      disconnect()
      inspector.beforeCommit()
      const animateLive = capture(live, events, pairs)
      drawLive(liveTree, active, pairs)
      animateLive?.()
      inspector.refresh()
      live.removeAttribute('aria-busy')
    }
  }

  return {
    preview,
    select: inspector.fromCode,
    dispose() {
      canvases.virtual.dispose()
      canvases.live.dispose()
    },
  }
}
