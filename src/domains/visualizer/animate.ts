import type { DiffEvent } from '../reconciler'
import { matches } from './matches'

const duration = 300
const timing = { duration, easing: 'cubic-bezier(.2,.7,.3,1)' }

function groups(svg: SVGSVGElement) {
  return new Map(Array.from(svg.querySelectorAll<SVGGElement>('g[data-path]'),
    group => [group.dataset.path!, group] as const))
}

/** Capture positions before redraw, then animate in the new SVG's coordinate system. */
export function capture(host: HTMLElement, events: readonly DiffEvent[]) {
  const old = host.querySelector('svg')
  if (!old || !old.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const pairs = matches(events)
  const previous = groups(old)
  const bounds = old.getBoundingClientRect()
  const container = host.getBoundingClientRect()
  const origins = new Map<string, DOMRect>()
  for (const [path, group] of previous) origins.set(path, group.getBoundingClientRect())

  return () => {
    const canvas = host.querySelector('svg')!
    const scale = Number(canvas.getAttribute('width')) / Number(canvas.getAttribute('viewBox')!.split(' ')[2])
    const current = groups(canvas)
    const destinations = new Map<string, DOMRect>()
    for (const [path, group] of current) destinations.set(path, group.getBoundingClientRect())

    for (const [path, group] of current) {
      const previousPath = pairs.toLive.get(path)
      const origin = previousPath === undefined ? undefined : origins.get(previousPath)
      const operation = group.dataset.operation
      if (!origin) {
        const replace = operation === 'REPLACE'
        group.animate([
          { opacity: 0, scale: replace ? '1.12' : '0.65' },
          { opacity: 1, scale: '1' },
        ], timing)
        continue
      }
      const end = destinations.get(path)!
      const dx = (origin.left + origin.width / 2 - end.left - end.width / 2) / scale
      const dy = (origin.top + origin.height / 2 - end.top - end.height / 2) / scale
      if (dx || dy || operation === 'MOVE') {
        group.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0px 0px' }], timing)
      }
      if (operation === 'TEXT') {
        group.querySelector('text')?.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], timing)
      }
      if (operation === 'UPDATE') {
        const detail = group.querySelector('.detail') ?? group.querySelector('rect')
        detail?.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], timing)
      }
    }

    // Keep only outgoing shapes. They must never participate in hit testing or zoom.
    old.querySelectorAll('path, [data-fold]').forEach(edge => edge.remove())
    const replaced = events.filter(e => e.type === 'REPLACE').map(e => e.path.join('.'))
    for (const [path, group] of previous) {
      const destination = pairs.toVirtual.get(path)
      if (destination !== undefined) {
        if (current.get(destination)?.dataset.operation !== 'TEXT') {
          group.parentElement?.remove()
          continue
        }
        group.querySelector('rect')?.remove()
        group.dataset.operation = 'TEXT'
      } else {
        group.dataset.operation = replaced.some(p => !p || path === p || path.startsWith(p + '.')) ? 'REPLACE' : 'REMOVE'
      }
      group.classList.add('active')
      group.removeAttribute('data-path')
      group.removeAttribute('tabindex')
    }
    if (!old.childElementCount) return
    old.setAttribute('aria-hidden', 'true')
    old.classList.add('leaving')
    old.style.left = bounds.left - container.left + host.scrollLeft + 'px'
    old.style.top = bounds.top - container.top + host.scrollTop + 'px'
    host.append(old)
    const fade = old.animate([{ opacity: 1 }, { opacity: 0, translate: '0 -9px' }], { duration: 205, fill: 'forwards' })
    fade.finished.then(() => old.remove(), () => old.remove())
  }
}
