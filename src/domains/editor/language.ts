import * as monaco from 'monaco-editor/editor/editor.api.js'
import { attributes, tags } from '../parser'
import { language } from './constants'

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
