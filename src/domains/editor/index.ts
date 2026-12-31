import type { CodeEditor, EditorOptions } from './types'

interface EditorBindings extends Pick<EditorOptions, 'change' | 'inspect'> {
  ready(): void
}

export function bindEditor(app: HTMLElement, { change, inspect, ready }: EditorBindings) {
  const input = app.querySelector<HTMLTextAreaElement>('#fallback')!
  const host = app.querySelector<HTMLElement>('#monaco')!
  let editor: CodeEditor | undefined
  let disposed = false

  function onChange(source: string) {
    if (input.value !== source) input.value = source
    change(source)
  }

  input.oninput = () => change(input.value)
  input.onclick = () => inspect?.(input.selectionStart, true)
  if (app.isConnected) void import('./monaco').then(({ mountEditor }) => {
    if (disposed) return
    const focused = document.activeElement === input
    editor = mountEditor({ host, source: input.value, change: onChange, inspect })
    input.hidden = true
    ready()
    if (focused) editor.focus()
  }).catch(() => {
    editor?.dispose()
    editor = undefined
    host.hidden = true
    input.hidden = false
  })

  return {
    read: () => input.value,
    replace(code: string) {
      if (editor) editor.replace(code)
      else onChange(code)
    },
    highlight: (range?: [number, number]) => editor?.highlight(range),
    mark: (line: number, message: string) => editor?.mark(line, message),
    setLanguage: () => editor?.setLanguage(),
    dispose() {
      disposed = true
      editor?.dispose()
    },
  }
}
