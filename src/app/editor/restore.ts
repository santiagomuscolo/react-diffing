import { t } from '../../i18n'
import { initialSource } from '../../examples/initial'
import { UNDO_RESTORE_MS } from '../constants'

export function bindRestore(app: HTMLElement, read: () => string, replace: (code: string) => void, signal: AbortSignal) {
  const restore = app.querySelector<HTMLButtonElement>('#restore')!
  const undo = app.querySelector<HTMLButtonElement>('#undo-restore')!
  const notice = app.querySelector<HTMLElement>('#restore-notice')!
  let draft: string | undefined
  let timer: ReturnType<typeof setTimeout>

  function dismiss() {
    clearTimeout(timer)
    draft = undefined
    notice.textContent = ''
    undo.onblur = null
    undo.hidden = true
  }

  app.addEventListener('languagechange', () => {
    if (!undo.hidden) notice.textContent = t('editor.restored')
  }, { signal })
  restore.onclick = () => {
    const previous = read()
    const example = initialSource()
    if (previous === example) return
    replace(example)
    draft = previous
    notice.textContent = t('editor.restored')
    undo.hidden = false
    timer = setTimeout(() => {
      if (document.activeElement !== undo) dismiss()
      else undo.onblur = dismiss
    }, UNDO_RESTORE_MS)
  }
  undo.onclick = () => {
    if (draft === undefined) return
    replace(draft)
    restore.focus()
  }
  return dismiss
}
