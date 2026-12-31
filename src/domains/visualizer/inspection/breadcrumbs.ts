import { t } from '../../../i18n'
import type { VNode } from '../../vdom'
import { address } from '../address'

function tooltip(node: VNode, indices: number[]) {
  const lines = [t('tree.path') + address(indices)]
  if (typeof node === 'string') lines.push(JSON.stringify(node))
  else {
    if (node.key !== undefined) lines.push('key=' + node.key)
    lines.push(t('tree.children') + node.children.length)
    for (const [name, value] of Object.entries(node.props)) lines.push(name + '=' + value)
  }
  return lines.join('\n')
}

export function breadcrumbs(
  nav: HTMLElement, tree: VNode, path: string, line: number | undefined,
  notices: string[], navigate: (path: string) => void,
) {
  const indices = path ? path.split('.').map(Number) : []
  nav.replaceChildren()
  if (line) {
    const location = document.createElement('span')
    location.textContent = t('editor.line') + line
    nav.append(location)
  }
  let node = tree
  for (let depth = 0; depth <= indices.length; depth++) {
    if (depth) {
      if (typeof node === 'string') break
      node = node.children[indices[depth - 1]]
      const separator = document.createElement('span')
      separator.setAttribute('aria-hidden', 'true')
      separator.textContent = '›'
      nav.append(separator)
    }
    const prefix = indices.slice(0, depth)
    const button = document.createElement('button')
    button.textContent = typeof node === 'string' ? JSON.stringify(node) : '<' + node.type + '>'
    button.title = tooltip(node, prefix)
    if (depth === indices.length) button.setAttribute('aria-current', 'location')
    button.onclick = () => navigate(prefix.join('.'))
    nav.append(button)
  }
  if (notices.length) nav.append(' · ' + notices.join(' · '))
  nav.scrollLeft = nav.scrollWidth
}
