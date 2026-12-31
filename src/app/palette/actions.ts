import { t } from '../../i18n'
import type { Command } from './commands'

export function bindActions(app: HTMLElement, signal: AbortSignal, close: () => void) {
  const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
  const dialog = app.querySelector<HTMLDialogElement>('#palette')!
  const status = get('command-status')
  const feedback = get('shortcut-feedback')
  let clearFeedback: ReturnType<typeof setTimeout>
  signal.addEventListener('abort', () => clearTimeout(clearFeedback))

  function notify(message: string) {
    if (signal.aborted) return
    if (dialog.open) {
      status.textContent = message
      return
    }
    feedback.textContent = message
    clearTimeout(clearFeedback)
    clearFeedback = setTimeout(() => { feedback.textContent = '' }, 3000)
  }

  return async function execute(command?: Command) {
    if (!command) return
    if (command.target === 'copy') {
      const draft = app.querySelector<HTMLTextAreaElement>('#fallback')!.value
      try {
        await navigator.clipboard.writeText(draft)
        notify(t('nav.copied'))
      } catch {
        notify(t('nav.failed'))
      }
      return
    }
    if (dialog.open) close()
    if (command.target === 'language') {
      app.querySelector<HTMLButtonElement>('#languages button[aria-pressed=false]')!.click()
      return
    }
    if (command.target === 'fit-both') {
      get('virtual-zoom-fit').click()
      if (get('virtual-link').getAttribute('aria-pressed') !== 'true') get('live-zoom-fit').click()
      return
    }
    const expanded = app.querySelector<HTMLElement>('.expanded [id$="-expand"]')
    if (expanded && ['history-tab', 'help'].includes(command.target)) expanded.click()
    const control = get(command.target)
    control.click()
    if (command.target === 'history-tab') control.focus()
  }
}
