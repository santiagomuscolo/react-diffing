import { minimap } from './minimap'
import { MAX_ZOOM, TREE_GUTTER, ZOOM_FACTOR } from '../constants'

type Point = { x: number; y: number }

export function bindZoom(host: HTMLElement, sync: (scale?: number) => void) {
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
  return { refresh, set, dispose: () => observer?.disconnect(), value: () => automatic ? undefined : scale }
}
