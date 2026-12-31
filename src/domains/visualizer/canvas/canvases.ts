import { t } from '../../../i18n'
import { bindZoom } from './zoom'

export function bindCanvases(app: HTMLElement, signal: AbortSignal) {
  const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
  let linked = false
  const virtual = bindZoom(get('virtual'), value => { if (linked) live.set(value) })
  const live = bindZoom(get('live'), value => { if (linked) virtual.set(value) })
  for (const side of ['virtual', 'live']) {
    get(side + '-link').onclick = () => {
      linked = !linked
      for (const id of ['virtual-link', 'live-link']) {
        get(id).setAttribute('aria-pressed', String(linked))
        get(id).title = linked ? t('tree.unlink') : t('tree.link')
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
      expand.title = full ? t('tree.exit') : t('tree.full')
      expand.setAttribute('aria-label', expand.title)
      expand.title += ' · ' + expand.getAttribute('aria-keyshortcuts')
      expand.focus()
    }
  }
  app.addEventListener('keydown', event => {
    if (event.key === 'Escape') app.querySelector<HTMLButtonElement>('.expanded [id$="-expand"]')?.click()
  }, { signal })
  return { virtual, live }
}
