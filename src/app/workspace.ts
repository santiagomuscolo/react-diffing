import { InputError, parse } from '../domains/parser'
import type { VNode } from '../domains/vdom'
import type { CodeEditor } from '../domains/editor/types'
import { bindRestore } from './restore'

export function workspace(
  app: HTMLElement,
  update: (tree: VNode, lines: Map<string, number>, source: string, synced: () => void) => void,
  select: (path: string | undefined, pin: boolean) => void,
  source: string,
) {
  const fallback = app.querySelector<HTMLTextAreaElement>('#fallback')!
  const error = app.querySelector<HTMLElement>('#error')!
  const status = app.querySelector<HTMLElement>('#status')!
  let editor: CodeEditor | undefined
  let issue: InputError | undefined
  let ranges = new Map<string, [number, number]>()

  function inspect(offset: number | undefined, pin: boolean) {
    if (issue) return
    let path: string | undefined
    // The parser visits parents first, so the last match is the innermost node.
    if (offset !== undefined) for (const [id, [start, end]] of ranges) {
      if (offset >= start && offset < end) path = id
    }
    select(path, pin)
  }

  function change(source: string) {
    dismissUndo()
    if (fallback.value !== source) fallback.value = source
    try {
      const lines = new Map<string, number>()
      ranges = new Map()
      const tree = parse(source, lines, ranges)
      issue = undefined
      status.textContent = 'Actualizando…'
      update(tree, lines, source, () => {
        if (!issue) status.textContent = 'En vivo'
      })
      error.textContent = ''
    } catch (e) {
      if (!(e instanceof InputError)) throw e
      editor?.highlight()
      issue = e
      status.textContent = 'Los árboles conservan la última versión válida.'
      error.textContent = 'Línea ' + e.line + ' · ' + e.message
      editor?.mark(e.line, e.message)
    }
  }

  fallback.oninput = () => change(fallback.value)
  fallback.onclick = () => inspect(fallback.selectionStart, true)
  const dismissUndo = bindRestore(app, () => fallback.value, code => {
    if (editor) editor.replace(code)
    else change(code)
  })
  change(source)

  const host = app.querySelector<HTMLElement>('#monaco')!
  if (app.isConnected) void import('../domains/editor/monaco').then(({ mountEditor }) => {
    const focused = document.activeElement === fallback
    editor = mountEditor({ host, source: fallback.value, change, inspect })
    fallback.hidden = true
    if (issue) editor.mark(issue.line, issue.message)
    if (focused) host.querySelector('textarea')?.focus()
  }).catch(() => {
    host.hidden = true
    fallback.hidden = false
    editor = undefined
  })
  return (path?: string) => editor?.highlight(issue || path === undefined ? undefined : ranges.get(path))
}
