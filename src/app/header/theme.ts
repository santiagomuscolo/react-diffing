import { t } from '../../i18n'
import { icon } from '../icons'
import { playPop } from './sound'

export function bindTheme(button: HTMLElement) {
  const root = document.documentElement
  function render() {
    const dark = root.dataset.theme === 'dark'
    button.innerHTML = icon(dark ? 'moon' : 'sun')
    button.title = dark ? t('nav.light') : t('nav.dark')
    button.setAttribute('aria-label', button.title)
    const shortcut = button.getAttribute('aria-keyshortcuts')
    if (shortcut) button.title += ' · ' + shortcut
  }
  render()
  button.onclick = () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      root.dataset.theme = theme
      render()
    }
    if (document.startViewTransition && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      document.startViewTransition(apply)
    } else {
      apply()
    }
    try { localStorage.setItem('theme', theme) } catch {}
    if (window.AudioContext) playPop(theme)
  }
}
