import { SVG_NS } from '../constants'
import type { Mutation } from '../../reconciler'

function visibleNode(panel: HTMLElement, path: string) {
  const box = panel.querySelector(`[data-path="${path}"]`)?.getBoundingClientRect()
  if (!box?.width) return
  const frame = panel.getBoundingClientRect()
  if (box.left >= frame.left && box.right <= frame.right &&
      box.top >= frame.top && box.bottom <= frame.bottom) return box
}

export function connect(
  host: HTMLElement,
  active: ReadonlyMap<string, Mutation['type']>,
  toLive: ReadonlyMap<string, string>,
  delay: number,
) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const virtual = host.querySelector<HTMLElement>('#virtual')!
  const live = host.querySelector<HTMLElement>('#live')!
  const frame = host.getBoundingClientRect()
  for (const [path, type] of active) {
    const oldPath = toLive.get(path)
    const parent = path.split('.').slice(0, -1).join('.')
    const destination = oldPath ?? (type === 'REPLACE' && !path ? '' : toLive.get(parent))
    if (destination === undefined) continue
    const a = visibleNode(virtual, path)
    const b = visibleNode(live, destination)
    if (!a || !b || a.right >= b.left) continue
    const x = a.right - frame.left
    const y = a.top + a.height / 2 - frame.top
    const endX = b.left - frame.left
    const endY = b.top + b.height / 2 - frame.top
    const mid = (x + endX) / 2
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.classList.add('transfer')
    svg.setAttribute('aria-hidden', 'true')
    svg.dataset.operation = type
    svg.style.setProperty('--delay', delay + 'ms')
    const line = document.createElementNS(SVG_NS, 'path')
    line.setAttribute('d', `M${x},${y} C${mid},${y} ${mid},${endY} ${endX},${endY}`)
    svg.append(line)
    host.append(svg)
    return
  }
}
