import { t } from '../../i18n'
import { commands, type Command } from './commands'

const applePlatformPattern = /Mac|iPhone|iPad/
const singleAlphanumericKey = /^[a-z0-9]$/i
const keyboardCodePrefix = /^(Key|Digit)/

export function bindShortcuts(
  app: HTMLElement,
  signal: AbortSignal,
  open: () => void,
  execute: (command: Command) => void,
) {
  const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
  const trigger = get('commands')
  if (applePlatformPattern.test(navigator.platform)) trigger.querySelector('kbd')!.textContent = '⌘ K'
  function updateHints() {
    trigger.title = t('nav.search') + ' · ' + trigger.querySelector('kbd')!.textContent
    for (const { target, label, shortcut } of commands(get)) {
      const ids = target === 'virtual-link' ? [target, 'live-link'] : [target]
      for (const id of ids) {
        const button = app.querySelector<HTMLElement>('#' + id)
        if (!button) continue
        button.setAttribute('aria-keyshortcuts', shortcut)
        if (button.hasAttribute('aria-label')) button.setAttribute('aria-label', label)
        button.title = label + ' · ' + shortcut
      }
    }
  }
  updateHints()
  app.addEventListener('languagechange', updateHints, { signal })

  document.addEventListener('keydown', event => {
    if (!app.isConnected || event.defaultPrevented || event.isComposing || event.shiftKey || app.querySelector('dialog[open]')) return
    if (event.target instanceof Element && event.target.closest('#monaco, input, textarea, [contenteditable], dialog')) return
    if (event.altKey) {
      if (event.ctrlKey || event.metaKey || event.getModifierState('AltGraph')) return
      const key = singleAlphanumericKey.test(event.key) ? event.key.toUpperCase() : event.code.replace(keyboardCodePrefix, '')
      const command = commands(get).find(item => item.shortcut === 'Alt+' + key)
      if (!command) return
      event.preventDefault()
      if (!event.repeat) void execute(command)
      return
    }
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
    event.preventDefault()
    open()
  }, { signal })
}
