import { attributeName, isBooleanAttribute, isValidAttribute } from '../html'
import { InputError } from './errors'
import type { AttributeNode } from './types'

function allowedHref(value: string | number) {
  try {
    const url = new URL(String(value), 'https://example.invalid')
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol)
  } catch {
    return false
  }
}

export function readProps(tag: string, attributes: AttributeNode[]) {
  const props: Record<string, string | number> = {}
  const seen = new Set<string>()
  for (const attr of attributes) {
    const line = attr.loc.start.line
    const key = attributeName(attr.name?.name ?? '')
    if (!isValidAttribute(tag, key) || seen.has(key)) throw new InputError('attribute', line)
    seen.add(key)

    const literal = attr.value?.type === 'JSXExpressionContainer' ? attr.value.expression : attr.value
    const value = literal?.value
    if (isBooleanAttribute(key) && (!attr.value || typeof value === 'boolean')) {
      if (value !== false) props[key] = ''
      continue
    }
    if (literal?.type !== 'Literal' || (typeof value !== 'string' && typeof value !== 'number')) {
      throw new InputError('attribute', line)
    }
    if (key === 'href' && !allowedHref(value)) throw new InputError('attribute', line)
    props[key] = value
  }
  return props
}
