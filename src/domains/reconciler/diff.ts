import type { VNode } from '../vdom'
import { EventType } from './constants'
import { diffProps } from './diffProps'
import { keyOf } from './keyOf'
import { reconcileChildren } from './reconcileChildren'
import type { DiffEvent, NodePath } from './types'

export function diff(previous: VNode, next: VNode): readonly DiffEvent[] {
  const events: DiffEvent[] = []

  function visit(before: VNode, after: VNode, path: NodePath, nextPath?: NodePath) {
    events.push(nextPath
      ? { type: EventType.Compare, path, nextPath }
      : { type: EventType.Compare, path })

    if (typeof before === 'string' && typeof after === 'string') {
      if (before !== after) events.push({ type: EventType.Text, path, value: after })
      return
    }

    if (
      typeof before === 'string' ||
      typeof after === 'string' ||
      before.type !== after.type ||
      keyOf(before) !== keyOf(after)
    ) {
      events.push({ type: EventType.Replace, path, node: after })
      return
    }

    const changes = diffProps(before.props, after.props)
    if (changes) events.push({ type: EventType.Update, path, changes })

    reconcileChildren(before.children, after.children, {
      compare(index, oldChild, newChild, nextIndex) {
        const destination = nextPath || index !== nextIndex
          ? [...(nextPath ?? path), nextIndex]
          : undefined
        visit(oldChild, newChild, [...path, index], destination)
      },
      create(index, node) {
        events.push({ type: EventType.Create, path: [...path, index], node })
      },
      remove(index) {
        events.push({ type: EventType.Remove, path: [...path, index] })
      },
      move(from, toIndex) {
        events.push({ type: EventType.Move, path: [...path, from], toIndex })
      },
    })
  }

  visit(previous, next, [])
  return events
}
