import { minimap } from './minimap'
import { MAX_ZOOM, TREE_GUTTER, ZOOM_FACTOR } from './constants'

type Point = { x: number; y: number }

function bindZoom(host: HTMLElement, sync: (scale?: number) => void) {
  const updateMap = minimap(host)
  const button = (action: string) =>
    host.closest('section')!.querySelector<HTMLButtonElement>('#' + host.id + '-zoom-' + action)!
  let automatic = true
  let scale = 1

  function refresh(requested?: number, cursor?: Point) {
    const svg = host.querySelector<SVGSVGElement>('svg:not(.leaving)')
    if (!svg) return
    const [, , width, height] = svg.getAttribute('viewBox')!.split(' ').map(Number)
    const fit = host.clientWidth > TREE_GUTTER && host.clientHeight > TREE_GUTTER
      ? Math.min(1, (host.clientWidth - TREE_GUTTER) / width, (host.clientHeight - TREE_GUTTER) / height)
      : 1
    const min = Math.min(0.1, fit)
    const previous = scale
    scale = automatic ? fit : Math.max(min, Math.min(MAX_ZOOM, requested ?? scale))
    const frame = host.getBoundingClientRect()
    const rect = svg.getBoundingClientRect()
    const x = cursor?.x ?? frame.left + host.clientWidth / 2
    const y = cursor?.y ?? frame.top + host.clientHeight / 2
    const u = (x - rect.left) / previous
    const v = (y - rect.top) / previous
    svg.setAttribute('width', String(width * scale))
    svg.setAttribute('height', String(height * scale))
    if (automatic) {
      host.scrollLeft = host.scrollTop = 0
    } else if (requested !== undefined) {
      const resized = svg.getBoundingClientRect()
      host.scrollLeft += resized.left + u * scale - x
      host.scrollTop += resized.top + v * scale - y
    }
    updateMap(svg)
    button('value').textContent = Math.round(scale * 100) + '%'
    button('fit').setAttribute('aria-pressed', String(automatic))
    button('out').disabled = scale <= min
    button('in').disabled = scale >= MAX_ZOOM
  }

  function set(value?: number, cursor?: Point) {
    automatic = value === undefined
    refresh(value, cursor)
  }
  function zoom(value?: number, cursor?: Point) {
    set(value, cursor)
    sync(automatic ? undefined : scale)
  }
  host.addEventListener('wheel', event => {
    if (!event.deltaY || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    zoom(event.deltaY < 0 ? scale * ZOOM_FACTOR : scale / ZOOM_FACTOR,
      { x: event.clientX, y: event.clientY })
  }, { passive: false })
  host.ondblclick = event => {
    const node = (event.target as Element).closest('[data-path]')
    if (!node) return
    zoom(Math.max(scale, 1))
    const rect = node.getBoundingClientRect()
    const frame = host.getBoundingClientRect()
    host.scrollLeft += rect.left + rect.width / 2 - frame.left - host.clientWidth / 2
    host.scrollTop += rect.top + rect.height / 2 - frame.top - host.clientHeight / 2
  }
  button('out').onclick = () => zoom(scale / ZOOM_FACTOR)
  button('in').onclick = () => zoom(scale * ZOOM_FACTOR)
  button('value').onclick = () => zoom(1)
  button('fit').onclick = () => zoom()

  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => refresh())
  observer?.observe(host)
  host.onpointerdown = event => {
    if ((event.target as Element).closest('[data-path], [data-fold]')) return
    if (event.button !== 0 || event.pointerType === 'touch') return
    const x = event.clientX + host.scrollLeft
    const y = event.clientY + host.scrollTop
    host.setPointerCapture(event.pointerId)
    host.onpointermove = move => {
      host.scrollLeft = x - move.clientX
      host.scrollTop = y - move.clientY
    }
  }
  host.onlostpointercapture = () => { host.onpointermove = null }
  return { refresh, set, value: () => automatic ? undefined : scale }
}

export function bindCanvases(app: HTMLElement) {
  const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
  let linked = false
  const virtual = bindZoom(get('virtual'), value => { if (linked) live.set(value) })
  const live = bindZoom(get('live'), value => { if (linked) virtual.set(value) })
  for (const side of ['virtual', 'live']) {
    get(side + '-link').onclick = () => {
      linked = !linked
      for (const id of ['virtual-link', 'live-link']) {
        get(id).setAttribute('aria-pressed', String(linked))
        get(id).title = linked ? 'Desvincular zoom' : 'Vincular zoom'
        get(id).setAttribute('aria-label', get(id).title)
        get(id).title += ' · ' + get(id).getAttribute('aria-keyshortcuts')
      }
      if (linked) {
        if (side === 'virtual') live.set(virtual.value())
        else virtual.set(live.value())
      }
    }
    const expand = get(side + '-expand')
    const panel = expand.closest('section')!
    expand.onclick = () => {
      const previous = app.querySelector<HTMLElement>('.expanded [id$="-expand"]')
      if (previous && previous !== expand) previous.click()
      const full = panel.classList.toggle('expanded')
      expand.setAttribute('aria-pressed', String(full))
      expand.title = full ? 'Salir de pantalla completa' : 'Pantalla completa'
      expand.setAttribute('aria-label', expand.title)
      expand.title += ' · ' + expand.getAttribute('aria-keyshortcuts')
      expand.focus()
    }
  }
  app.addEventListener('keydown', event => {
    if (event.key === 'Escape') app.querySelector<HTMLButtonElement>('.expanded [id$="-expand"]')?.click()
  })
  return { virtual, live }
}
