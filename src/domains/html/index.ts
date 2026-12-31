import { htmlTagNames } from 'html-tag-names'
import { htmlElementAttributes } from 'html-element-attributes'
import { htmlVoidElements } from 'html-void-elements'
import { blockedAttributes, blockedTags, booleanAttributes, jsxAliases } from './constants'

const dataOrAriaAttribute = /^(data|aria)-[a-z0-9_-]+$/

export const tags = htmlTagNames.filter(tag => !blockedTags.has(tag))
const voidTags = new Set(htmlVoidElements)
const globals = [...htmlElementAttributes['*'], 'key', 'aria-label']
const catalog = new Map(tags.map(tag => {
  const names = [...globals, ...(htmlElementAttributes[tag] ?? [])]
  return [tag, new Set(names.filter(name => !blockedAttributes.has(name) && !name.startsWith('on')))]
}))

export function isValidTag(tag: string) {
  return catalog.has(tag)
}

export function isVoidElement(tag: string) {
  return voidTags.has(tag)
}

export function attributeName(name: string) {
  return jsxAliases.get(name) ?? name.toLowerCase()
}

export function isBooleanAttribute(name: string) {
  return booleanAttributes.has(attributeName(name))
}

export function isValidAttribute(tag: string, name: string) {
  const allowed = catalog.get(tag)
  return !!allowed && (allowed.has(name) || dataOrAriaAttribute.test(name))
}

export function attributesFor(tag: string) {
  const allowed = catalog.get(tag)
  if (!allowed) return []
  const aliases = [...jsxAliases].filter(([, name]) => allowed.has(name)).map(([alias]) => alias)
  return [...aliases, ...allowed]
}
