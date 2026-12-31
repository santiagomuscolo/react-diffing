import { t } from '../../i18n'
import { bindEditor } from '../../domains/editor'
import { InputError, parseDocument, type ParsedDocument } from '../../domains/parser'
import { bindRestore } from './restore'
import { initialSource, isInitialSource } from '../../examples/initial'

interface WorkspaceOptions {
  signal: AbortSignal
  source: string
  resetSimulation(): void
  select(path: string | undefined, pin: boolean): void
  update(document: ParsedDocument, synced: () => void): void
}

export function bindWorkspace(app: HTMLElement, { source, select, update, signal, resetSimulation }: WorkspaceOptions) {
  const error = app.querySelector<HTMLElement>('#error')!
  const status = app.querySelector<HTMLElement>('#status')!
  let draft: ParsedDocument | undefined
  let issue: InputError | undefined
  let updating = false
  let translating = false

  function feedback() {
    if (issue) {
      const message = t(`errors.${issue.code}`) + issue.detail
      status.textContent = t('editor.invalid')
      error.textContent = t('editor.line') + issue.line + ' · ' + message
      editor.mark(issue.line, message)
    } else {
      status.textContent = updating ? t('editor.updating') : t('editor.live')
      error.textContent = ''
    }
  }

  function change(code: string) {
    if (!translating) dismissUndo()
    try {
      draft = parseDocument(code)
    } catch (e) {
      if (!(e instanceof InputError)) throw e
      issue = e
      editor.highlight()
      feedback()
      return
    }
    issue = undefined
    updating = true
    feedback()
    update(draft, () => {
      updating = false
      if (!issue) feedback()
    })
  }

  const editor = bindEditor(app, {
    change,
    ready: feedback,
    inspect(offset, pin) {
      if (!issue) select(offset === undefined ? undefined : draft?.pathAt(offset), pin)
    },
  })
  const dismissUndo = bindRestore(app, editor.read, editor.replace, signal)
  app.addEventListener('languagechange', () => {
    editor.setLanguage()
    if (isInitialSource(editor.read())) {
      resetSimulation()
      translating = true
      try {
        editor.replace(initialSource())
      } finally {
        translating = false
      }
    }
    feedback()
  }, { signal })

  return {
    initialize: () => editor.replace(source),
    highlight(path?: string) {
      editor.highlight(issue || path === undefined ? undefined : draft?.ranges.get(path))
    },
    dispose() {
      dismissUndo()
      editor.dispose()
    },
  }
}
