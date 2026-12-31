import { bindActions } from './actions'
import { bindShortcuts } from './shortcuts'
import { t } from '../../i18n'
import { icon } from '../icons'
import { commands, filterCommands, type Command } from './commands'

export function bindPalette(app: HTMLElement, signal: AbortSignal) {
  const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
  const trigger = get('commands')
  const dialog = app.querySelector<HTMLDialogElement>('#palette')!
  const input = dialog.querySelector('input')!
  const options = get('command-options')
  const status = get('command-status')
  let origin: HTMLElement | null = null
  let results: Command[] = []
  let selected = 0
  const execute = bindActions(app, signal, close)

  function select(index: number) {
    if (!results.length) return
    selected = (index + results.length) % results.length
    Array.from(options.children).forEach((option, i) => {
      option.setAttribute('aria-selected', String(i === selected))
    })
    const active = options.children[selected]
    input.setAttribute('aria-activedescendant', active.id)
    active.scrollIntoView?.({ block: 'nearest' })
  }

  function close() {
    dialog.close()
    origin?.focus({ preventScroll: true })
  }

  function render() {
    results = filterCommands(commands(get), input.value)
    input.removeAttribute('aria-activedescendant')
    status.textContent = results.length ? '' : t('nav.none')
    options.replaceChildren(...results.map(({ label, symbol, shortcut }, index) => {
      const item = document.createElement('div')
      item.id = 'command-' + index
      item.setAttribute('role', 'option')
      item.innerHTML = icon(symbol)
      const hint = document.createElement('kbd')
      hint.textContent = shortcut
      item.append(label, hint)
      item.onmousedown = event => event.preventDefault()
      item.onclick = () => void execute(results[index])
      return item
    }))
    select(0)
  }

  function open() {
    if (dialog.open || app.querySelector('dialog[open]')) return
    origin = document.activeElement instanceof HTMLElement ? document.activeElement : trigger
    input.value = ''
    dialog.showModal()
    render()
    input.focus()
  }

  trigger.onclick = open
  bindShortcuts(app, signal, open, execute)
  input.oninput = render
  dialog.querySelector('button')!.onclick = close
  dialog.onclick = event => { if (event.target === dialog) close() }
  dialog.oncancel = event => { event.preventDefault(); close() }
  dialog.onkeydown = event => {
    if (event.isComposing || !['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(event.key)) return
    if (event.key === 'Enter' && event.target !== input) return
    event.preventDefault()
    event.stopPropagation()
    if (event.key === 'Escape') return close()
    if (event.key === 'Enter') return void execute(results[selected])
    select(selected + (event.key === 'ArrowDown' ? 1 : -1))
  }
}
