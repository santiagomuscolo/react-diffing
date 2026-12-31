import { t } from '../../i18n'
import * as monaco from 'monaco-editor/editor/editor.api.js'
import 'monaco-editor/editor/contrib/suggest/browser/suggestController.js'
import 'monaco-editor/editor/contrib/hover/browser/hoverContribution.js'
import Worker from 'monaco-editor/editor/editor.worker.js?worker'
import './language'
import { currentTheme } from './themes'
import { language } from './constants'
import type { CodeEditor, EditorOptions } from './types'

self.MonacoEnvironment = { getWorker: () => new Worker() }

export function mountEditor({ host, source, change, inspect }: EditorOptions): CodeEditor {
  const model = monaco.editor.createModel(source, language)
  model.updateOptions({ tabSize: 2, insertSpaces: true })
  host.hidden = false
  const editor = monaco.editor.create(host, {
    model, theme: currentTheme(), automaticLayout: true, minimap: { enabled: false },
    fontSize: 14, lineHeight: 23, lineNumbersMinChars: 2, folding: false,
    scrollBeyondLastLine: false, padding: { top: 12 }, wordWrap: 'on',
    ariaLabel: t('editor.title'), fixedOverflowWidgets: true, tabFocusMode: true,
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
    focus: () => editor.focus(),
    setLanguage() { editor.updateOptions({ ariaLabel: t('editor.title') }) },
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
