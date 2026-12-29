import type { VNode } from '../vdom'
import type { matches } from './matches'

type Pairing = ReturnType<typeof matches>
type Selection = { side: 'virtual' | 'live'; path: string }

function find(tree: VNode, path: string) {
  let node = tree
  if (path) for (const index of path.split('.')) {
    if (typeof node === 'string') break
    node = node.children[Number(index)]
  }
  return node
}

export function bindInspector(app: HTMLElement, highlight: (path?: string) => void) {
  const info = app.querySelector<HTMLElement>('#inspector')!
  const virtual = app.querySelector<HTMLElement>('#virtual')!
  const live = app.querySelector<HTMLElement>('#live')!

  let selected: Selection | undefined
  let pinned = false
  let pending: Pairing | undefined
  let tree: VNode
  let lines: Map<string, number>

  function clear() {
    app.querySelectorAll('.tree .inspected, .tree .route, .tree .ancestor')
      .forEach(el => el.classList.remove('inspected', 'route', 'ancestor', 'pinned'))
    info.hidden = true
    highlight()
  }

  function trace(host: HTMLElement, path: string) {
    let current = path
    let found = false
    while (true) {
      const group = host.querySelector(`[data-path="${current}"]`)
      if (group) {
        group.classList.add(found ? 'ancestor' : 'inspected')
        if (!found && pinned) group.classList.add('pinned')
        found = true
        host.querySelector(`[data-edge="${current}"]`)?.classList.add('route')
      }
      if (!current) break
      current = current.split('.').slice(0, -1).join('.')
    }
    return !host.querySelector(`[data-path="${path}"]`)
  }

  function show() {
    clear()
    if (!selected) return
    const { path, side } = selected
    const v = side === 'virtual' || !pending ? path : pending.toVirtual.get(path)
    const d = side === 'live' || !pending ? path : pending.toLive.get(path)
    const details: string[] = []
    if (v !== undefined) {
      if (trace(virtual, v)) details.push('Rama plegada en VDOM')
      const node = find(tree, v)
      const line = lines.get(v)
      highlight(v)
      if (line) details.push('Línea ' + line)
      if (typeof node === 'string') details.push(JSON.stringify(node))
      else {
        details.push('<' + node.type + '>')
        if (node.key !== undefined) details.push('key=' + node.key)
        details.push('Hijos: ' + node.children.length)
        for (const [name, value] of Object.entries(node.props)) details.push(name + '=' + value)
      }
    }
    if (d !== undefined) {
      if (trace(live, d)) details.push('Rama plegada en DOM')
    }
    details.push('Ruta: ' + (path ? '[' + path.split('.').join('][') + ']' : 'raíz'))
    details.push('Profundidad: ' + (path ? path.split('.').length : 0))
    if (d === undefined) details.push('Pendiente de insertar')
    if (v === undefined) details.push('Pendiente de retirar')
    info.querySelector('span')!.textContent = details.join('  ·  ')
    info.hidden = false
    info.querySelector('button')!.hidden = !pinned
  }

  function reset() {
    selected = undefined
    pinned = false
    clear()
  }
  function select(item: Selection, pin: boolean) {
    if (!pin && selected?.side === item.side && selected.path === item.path) return
    if (selected?.side === item.side && selected.path === item.path && pinned && pin) return reset()
    if (!pin && pinned) return
    selected = item
    pinned = pin
    show()
  }

  for (const side of ['virtual', 'live'] as const) {
    const host = side === 'virtual' ? virtual : live
    function handle(event: Event) {
      const group = (event.target as Element).closest<SVGElement>('[data-path]')
      if (!group || (event as MouseEvent).detail === 2) return
      const pin = event.type === 'click' || event.type === 'keydown'
      select({ side, path: group.dataset.path! }, pin)
    }
    host.onmouseover = handle
    host.addEventListener('focusin', handle)
    host.onclick = handle
    host.onkeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        handle(event)
      }
    }
    for (const type of ['mouseout', 'focusout']) {
      host.addEventListener(type, event => {
        const group = (event.target as Element).closest('[data-path]')
        const next = (event as MouseEvent).relatedTarget
        if (!pinned && group && !(next instanceof Node && group.contains(next))) reset()
      })
    }
  }
  info.querySelector('button')!.onclick = reset
  app.addEventListener('keydown', event => { if (event.key === 'Escape') reset() })

  return {
    fromCode(path: string | undefined, pin: boolean) {
      if (path !== undefined) select({ side: 'virtual', path }, pin)
      else if (selected && !pinned) reset()
    },
    update(next: VNode, locations: Map<string, number>, pairs: Pairing | undefined, edits: Pairing) {
      if (pinned && selected) {
        const prior = selected.side === 'live' && pending ? pending.toVirtual.get(selected.path) : selected.path
        const path = prior === undefined ? undefined : edits.toVirtual.get(prior)
        if (path === undefined) reset()
        else {
          clear()
          selected = { side: 'virtual', path }
        }
      } else reset()
      tree = next
      lines = locations
      pending = pairs
    },
    beforeCommit() {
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
