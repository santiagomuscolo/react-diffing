import * as monaco from 'monaco-editor/editor/editor.api.js'
import { theme } from './constants'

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

export function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? darkTheme : theme
}
