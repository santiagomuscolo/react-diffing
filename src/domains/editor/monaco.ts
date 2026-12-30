import * as monaco from 'monaco-editor/editor/editor.api.js'
import 'monaco-editor/editor/contrib/suggest/browser/suggestController.js'
import 'monaco-editor/editor/contrib/hover/browser/hoverContribution.js'
import Worker from 'monaco-editor/editor/editor.worker.js?worker'
import { attributes, tags } from '../parser'
import { language, theme } from './constants'
import type { CodeEditor, EditorOptions } from './types'

self.MonacoEnvironment = { getWorker: () => new Worker() }
monaco.languages.register({ id: language })
monaco.languages.setMonarchTokensProvider(language, {
  tokenizer: {
    root: [[/<\/?[\w-]+/, 'tag', '@tag'], [/[^<]+/, '']],
    tag: [[/\/?>/, 'tag', '@pop'], [/"[^"]*"|'[^']*'/, 'string'], [/\w+/, 'attribute']],
  },
})
monaco.languages.registerCompletionItemProvider(language, {
  triggerCharacters: ['<', ' '],
  provideCompletionItems(model, position) {
    const word = model.getWordUntilPosition(position)
    const line = position.lineNumber
    const prefix = model.getLineContent(line).slice(0, word.startColumn - 1)
    const tag = prefix.endsWith('<')
    const values = tag ? tags : /<[\w]+[^>]*\s$/.test(prefix) ? attributes : []
    return { suggestions: values.map(label => ({
      label,
      kind: monaco.languages.CompletionItemKind.Snippet,
      range: new monaco.Range(line, word.startColumn, line, position.column),
      insertText: tag ? (['br', 'hr'].includes(label) ? label + ' />' : label + '>$0</' + label + '>') : label + '="$0"',
      insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    })) }
  },
})
monaco.editor.defineTheme(theme, {
  base: 'vs', inherit: true,
  rules: [
    { token: 'tag', foreground: 'A30050' },
    { token: 'attribute', foreground: '764797' },
    { token: 'string', foreground: '93501F' },
  ],
  colors: {
    'editor.background': '#FFFFFF', 'editor.lineHighlightBackground': '#FFFAFD',
    'editor.selectionBackground': '#FFD4E8', 'editorCursor.foreground': '#A30050',
  },
})

const darkTheme = 'portfolio-dark'
monaco.editor.defineTheme(darkTheme, {
  base: 'vs-dark', inherit: true,
  rules: [
    { token: 'tag', foreground: 'FF80B5' },
    { token: 'attribute', foreground: 'D4B8FF' },
    { token: 'string', foreground: 'FFC59E' },
  ],
  colors: {
    'editor.background': '#1E1C23', 'editor.foreground': '#F5F2F4',
    'editor.lineHighlightBackground': '#292630', 'editor.selectionBackground': '#50293E',
    'editorCursor.foreground': '#FF80B5', 'editorLineNumber.foreground': '#AAA4B0',
  },
})

function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? darkTheme : theme
}

export function mountEditor({ host, source, change, inspect }: EditorOptions): CodeEditor {
  const model = monaco.editor.createModel(source, language)
  model.updateOptions({ tabSize: 2, insertSpaces: true })
  host.hidden = false
  const editor = monaco.editor.create(host, {
    model, theme: currentTheme(), automaticLayout: true, minimap: { enabled: false },
    fontSize: 14, lineHeight: 23, lineNumbersMinChars: 2, folding: false,
    scrollBeyondLastLine: false, padding: { top: 12 }, wordWrap: 'on',
    ariaLabel: 'Código JSX', fixedOverflowWidgets: true, tabFocusMode: true,
  })
  const observer = new MutationObserver(() => monaco.editor.setTheme(currentTheme()))
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  model.onDidChangeContent(() => {
    monaco.editor.setModelMarkers(model, language, [])
    change(model.getValue())
  })
  const selection = editor.createDecorationsCollection()
  editor.onMouseMove(({ target }) => {
    const pos = target.position
    inspect?.(pos && target.type === monaco.editor.MouseTargetType.CONTENT_TEXT
      ? model.getOffsetAt(pos) : undefined, false)
  })
  editor.onMouseLeave(() => inspect?.(undefined, false))
  editor.onMouseDown(({ target, event }) => {
    if (target.position && event.leftButton && target.type === monaco.editor.MouseTargetType.CONTENT_TEXT) {
      inspect?.(model.getOffsetAt(target.position), true)
    }
  })
  return {
    highlight(offsets) {
      selection.clear()
      if (!offsets) return
      const start = model.getPositionAt(offsets[0])
      const end = model.getPositionAt(offsets[1])
      const range = monaco.Range.fromPositions(start, end)
      selection.set([{ range, options: { inlineClassName: 'inspected-line' } }])
      if (!editor.hasTextFocus() && !host.matches(':hover')) {
        editor.revealLineInCenterIfOutsideViewport(start.lineNumber)
      }
    },
    dispose() {
      observer.disconnect()
      editor.dispose()
      model.dispose()
    },
    replace(code) {
      if (model.getValue() === code) return
      editor.pushUndoStop()
      editor.executeEdits('restore', [{ range: model.getFullModelRange(), text: code }])
      editor.pushUndoStop()
    },
    mark(line, message) {
      monaco.editor.setModelMarkers(model, language, [{
        severity: monaco.MarkerSeverity.Error, message,
        startLineNumber: line, endLineNumber: line, startColumn: 1,
        endColumn: model.getLineMaxColumn(line),
      }])
    },
  }
}
