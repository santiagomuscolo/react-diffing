import { templateKeyPattern } from '../../i18n/patterns'
import { chooseLanguage, currentLanguage, t } from '../../i18n'
import type { Key } from '../../i18n/types'

export function bindLanguage(app: HTMLElement) {
  const bindings = new Map<Node, string>()
  function bind(node: Node) {
    if (node.nodeValue?.includes('{{')) bindings.set(node, node.nodeValue)
  }
  const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) bind(walker.currentNode)
  for (const element of app.querySelectorAll('[title], [aria-label], [placeholder]')) {
    for (const attr of element.attributes) bind(attr)
  }
  const buttons = app.querySelectorAll<HTMLButtonElement>('#languages button')

  function render() {
    document.documentElement.lang = currentLanguage()
    document.title = 'Diffing Lab · Santiago Muscolo · ' + t('nav.title')
    for (const [node, text] of bindings) {
      node.nodeValue = text.replace(templateKeyPattern, (_, key: Key) => t(key))
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.lang === currentLanguage()))
  }
  for (const button of buttons) {
    button.onclick = () => {
      const language = button.lang === 'en' ? 'en' : 'es'
      if (!chooseLanguage(language)) return
      render()
      app.dispatchEvent(new Event('languagechange'))
    }
  }
  render()
}
