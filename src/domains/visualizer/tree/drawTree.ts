import { t } from '../../../i18n'
import type { Mutation } from '../../reconciler'
import type { VNode } from '../../vdom'
import { SVG_NS } from '../constants'
import { layout } from './layout'

function svg(tag: string, attributes: Record<string, string | number>, text?: string) {
  const el = document.createElementNS(SVG_NS, tag)
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, String(value))
  if (text !== undefined) el.textContent = text
  return el
}

export function drawTree(host: Element, tree: VNode, selected: ReadonlyMap<string, Mutation['type']>, collapsed: ReadonlySet<string>) {
  const { nodes, width, height } = layout(tree, collapsed)
  const canvas = svg('svg', {
    viewBox: [0, 0, width, height].join(' '),
    width, height, role: 'group', 'aria-label': nodes.map(n => n.label).join(', '),
  })
  for (const { x, y, parent, path } of nodes) {
    if (!parent) continue
    const mid = (y + parent.y) / 2
    canvas.append(svg('path', {
      'data-edge': path.join('.'),
      d: `M ${parent.x} ${parent.y} C ${parent.x} ${mid + 24}, ${x} ${mid - 24}, ${x} ${y}`,
    }))
  }
  for (const { x, y, label, detail, text, path, descendants, folded } of nodes) {
    const id = path.join('.')
    const active = selected.get(id) ?? (folded
      ? [...selected].find(([p]) => !id || p.startsWith(id + '.'))?.[1] : undefined)
    const anchor = svg('g', { transform: `translate(${x} ${y})` })
    const group = svg('g', {
      'data-path': path.join('.'),
      tabindex: 0, role: 'button', 'aria-label': [label, detail].filter(Boolean).join(' '),
      class: [text ? 'literal' : 'tag', active ? 'active' : ''].join(' '),
    })
    if (active) group.dataset.operation = active
    const w = Math.min(98, Math.max(74, label.length * 9 + 18))
    const h = detail ? 54 : 38
    group.append(
      svg('title', {}, [label, detail].filter(Boolean).join(' ')),
      svg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 9 }),
      svg('text', { y: detail ? -4 : 5 }, label.length > 9 ? label.slice(0, 8) + '…' : label),
    )
    if (detail) group.append(svg('text', { y: 15, class: 'detail' },
      detail.length > 10 ? detail.slice(0, 9) + '…' : detail))
    anchor.append(group)
    if (descendants) {
      const control = svg('g', {
        'data-fold': id, 'data-label': label, role: 'button', tabindex: 0, 'aria-expanded': String(!folded),
        'aria-label': (folded ? t('tree.expand') : t('tree.collapse')) + label,
        transform: `translate(0 ${h / 2 + 3})`,
      })
      const size = folded ? 42 : 20
      control.append(svg('rect', { x: -size / 2, y: -9, width: size, height: 18, rx: 9 }),
        svg('text', { y: 4 }, folded ? '+' + descendants : '−'))
      anchor.append(control)
    }
    canvas.append(anchor)
  }
  host.replaceChildren(canvas)
}

export function translateFolds(host: HTMLElement) {
  for (const fold of host.querySelectorAll<SVGElement>('[data-fold]')) {
    const action = fold.getAttribute('aria-expanded') === 'true' ? t('tree.collapse') : t('tree.expand')
    fold.setAttribute('aria-label', action + fold.dataset.label)
  }
}
