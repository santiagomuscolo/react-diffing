import { icon } from '../icons'
import { commands, filterCommands, type Command } from './commands'
import './palette.css'

export function bindPalette(app: HTMLElement) {
  const get = (id: string) => app.querySelector<HTMLElement>('#' + id)!
  const trigger = get('commands')
  const dialog = app.querySelector<HTMLDialogElement>('#palette')!
  const input = dialog.querySelector('input')!
  const options = get('command-options')
  const status = get('command-status')
  const feedback = get('shortcut-feedback')
  let clearFeedback: ReturnType<typeof setTimeout>
  let origin: HTMLElement | null = null
  let results: Command[] = []
  let selected = 0
  if (/Mac|iPhone|iPad/.test(navigator.platform)) trigger.querySelector('kbd')!.textContent = '⌘ K'
  trigger.title = 'Buscar comandos · ' + trigger.querySelector('kbd')!.textContent
  for (const { target, label, shortcut } of commands(get)) {
    const ids = target === 'virtual-link' ? [target, 'live-link'] : [target]
    for (const id of ids) {
      const button = get(id)
      if (!button) continue
      button.setAttribute('aria-keyshortcuts', shortcut)
      button.title = label + ' · ' + shortcut
    }
  }

  function notify(message: string) {
    if (dialog.open) {
      status.textContent = message
      return
    }
    feedback.textContent = message
    clearTimeout(clearFeedback)
    clearFeedback = setTimeout(() => { feedback.textContent = '' }, 3000)
  }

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

  async function execute(command?: Command) {
    if (!command) return
    if (command.target === 'copy') {
      const draft = app.querySelector<HTMLTextAreaElement>('#fallback')!.value
      try {
        await navigator.clipboard.writeText(draft)
        notify('Código JSX copiado.')
      } catch {
        notify('No se pudo copiar. Seleccioná el código en el editor y copialo manualmente.')
      }
      return
    }
    if (dialog.open) close()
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

  function render() {
    results = filterCommands(commands(get), input.value)
    input.removeAttribute('aria-activedescendant')
    status.textContent = results.length ? '' : 'No se encontraron comandos.'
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
  document.addEventListener('keydown', event => {
    if (!app.isConnected || event.defaultPrevented || event.isComposing || event.shiftKey || app.querySelector('dialog[open]')) return
    if (event.target instanceof Element && event.target.closest('#monaco, input, textarea, [contenteditable], dialog')) return
    if (event.altKey) {
      if (event.ctrlKey || event.metaKey || event.getModifierState('AltGraph')) return
      const key = /^[a-z0-9]$/i.test(event.key) ? event.key.toUpperCase() : event.code.replace(/^(Key|Digit)/, '')
      const command = commands(get).find(item => item.shortcut === 'Alt+' + key)
      if (!command) return
      event.preventDefault()
      if (!event.repeat) void execute(command)
      return
    }
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
    event.preventDefault()
    open()
  })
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
