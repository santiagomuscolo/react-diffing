import { attributeName, attributesFor, isBooleanAttribute, isVoidElement, tags } from '../html'

const openingTagWithSpace = /^<([a-z][a-z0-9]*)\s/
const trailingWhitespace = /\s$/
const completeAttributeValues = /"[^"]*"|'[^']*'|\{[^{}]*\}/g
const tagEndOrUnclosedValue = /[>"'{}]/
const attributeNamePattern = /[\w-]+/g

export function completions(prefix: string) {
  if (prefix.endsWith('<')) {
    return tags.map(label => ({
      label,
      insertText: isVoidElement(label) ? label + ' />' : label + '>$0</' + label + '>',
    }))
  }

  const opening = prefix.slice(prefix.lastIndexOf('<'))
  const match = openingTagWithSpace.exec(opening)
  if (!match || !trailingWhitespace.test(opening)) return []
  const remaining = opening.slice(match[0].length).replace(completeAttributeValues, '')
  if (tagEndOrUnclosedValue.test(remaining)) return []

  const used = new Set(Array.from(remaining.matchAll(attributeNamePattern), item => attributeName(item[0])))
  return attributesFor(match[1])
    .filter(label => !used.has(attributeName(label)))
    .map(label => ({ label, insertText: isBooleanAttribute(label) ? label : label + '="$0"' }))
}
