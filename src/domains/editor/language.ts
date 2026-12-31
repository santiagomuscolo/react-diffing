import * as monaco from 'monaco-editor/editor/editor.api.js'
import { completions } from './completions'
import { language } from './constants'

const tagStartPattern = /<\/?[\w-]+/
const textOutsideTags = /[^<]+/
const lineCommentPattern = /^\s*\/\/.*/
const tagEndPattern = /\/?>/
const quotedAttributeValue = /"[^"]*"|'[^']*'/
const attributeTokenPattern = /\w+/

monaco.languages.register({ id: language })
monaco.languages.setMonarchTokensProvider(language, {
  tokenizer: {
    root: [[lineCommentPattern, 'comment'], [tagStartPattern, 'tag', '@tag'], [textOutsideTags, '']],
    tag: [[tagEndPattern, 'tag', '@pop'], [quotedAttributeValue, 'string'], [attributeTokenPattern, 'attribute']],
  },
})
monaco.languages.registerCompletionItemProvider(language, {
  triggerCharacters: ['<', ' '],
  provideCompletionItems(model, position) {
    const word = model.getWordUntilPosition(position)
    const line = position.lineNumber
    const prefix = model.getValueInRange(new monaco.Range(1, 1, line, word.startColumn))
    return { suggestions: completions(prefix).map(({ label, insertText }) => ({
      label,
      kind: monaco.languages.CompletionItemKind.Snippet,
      range: new monaco.Range(line, word.startColumn, line, position.column),
      insertText,
      insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    })) }
  },
})
