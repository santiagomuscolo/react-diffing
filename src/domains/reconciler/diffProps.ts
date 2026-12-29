import type { Attributes } from '../vdom'
import type { PropChanges } from './types'

export function diffProps(previous: Attributes, next: Attributes): PropChanges | null {
  const changed = Object.entries(next).filter(([name, value]) =>
    !Object.hasOwn(previous, name) || previous[name] !== value
  )
  const remove = Object.keys(previous).filter(name => !Object.hasOwn(next, name))

  if (!changed.length && !remove.length) return null
  return { set: Object.fromEntries(changed), remove }
}
