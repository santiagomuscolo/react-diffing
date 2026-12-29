import { diff, EventType } from '../domains/reconciler'
import { showMetrics } from './metrics'
import { reconcileDom } from '../domains/renderer'
import type { VNode } from '../domains/vdom'
import { readDom } from '../domains/visualizer'
import { changedPaths } from '../domains/visualizer/changedPaths'
import { DOM_DELAY_MS } from './constants'
import { workspace } from './workspace'
import { template } from './template'
import { showChanges } from './changes'
import { bindBranches } from '../domains/visualizer/branches'
import { bindCanvases } from '../domains/visualizer/zoom'
import { bindTour } from './tour/tour'
import { bindTheme } from './theme'
import { bindInspector } from '../domains/visualizer/inspect'
import { matches } from '../domains/visualizer/matches'
import { capture } from '../domains/visualizer/animate'
import { connect } from '../domains/visualizer/transfer'

export function start(app: HTMLElement, dom = document.createElement('div')) {
  app.innerHTML = template
  const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
  bindTour(app)
  bindTheme(get('theme'))
  const canvases = bindCanvases(app)
  const panels = app.querySelector<HTMLElement>('.trees')!
  const disconnect = () => panels.querySelector('.transfer')?.remove()
  panels.addEventListener('scroll', disconnect, true)
  panels.addEventListener('click', disconnect)

  let mounted: VNode | undefined
  let virtual: VNode | undefined
  let pending: ReturnType<typeof setTimeout> | undefined
  let highlight: ((path?: string) => void) | undefined
  const inspector = bindInspector(app, path => highlight?.(path))
  const drawVirtual = bindBranches(get('virtual'), canvases.virtual.refresh, inspector.refresh)
  const drawLive = bindBranches(get('live'), canvases.live.refresh, inspector.refresh)
  highlight = workspace(app, (tree, lines) => {
    clearTimeout(pending)
    disconnect()
    const initial = mounted === undefined
    const events = mounted === undefined ? [] : diff(mounted, tree)
    const changes = events.filter(event => event.type !== EventType.Compare)
    const active = changedPaths(changes)
    const pairs = changes.length ? matches(events) : undefined
    const virtualEvents = virtual && virtual !== mounted ? diff(virtual, tree) : events
    inspector.update(tree, lines, pairs, matches(virtualEvents))
    const animateVirtual = capture(get('virtual'), virtualEvents)
    virtual = tree
    drawVirtual(tree, active, virtualEvents)
    inspector.refresh()
    if (pairs) connect(panels, active, pairs.toLive, DOM_DELAY_MS)
    animateVirtual?.()

    function commit() {
      disconnect()
      inspector.beforeCommit()
      const animateLive = capture(get('live'), events)
      const { records, metrics } = reconcileDom(
        dom, changes, events.length - changes.length, mounted, tree,
      )
      mounted = tree
      drawLive(readDom(dom.firstChild!), active, events)
      animateLive?.()
      inspector.refresh()
      get('live').removeAttribute('aria-busy')
      showMetrics(get('metrics'), metrics)
      showChanges(get('changes'), records, initial)
    }

    if (!changes.length) return commit()
    get('live').setAttribute('aria-busy', 'true')
    pending = setTimeout(commit, DOM_DELAY_MS)
  }, inspector.fromCode)
}
