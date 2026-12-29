import type { VNode } from '../vdom'
import { keyOf } from './keyOf'
import { moveChildren } from './moveChildren'
import type { ChildVisitor } from './types'

function indexChildren(children: readonly VNode[]) {
  // Explicit keys are strings, so key="0" cannot collide with unkeyed position 0.
  const indices = new Map<string | number, number>()
  children.forEach((child, index) => {
    const identity = keyOf(child) ?? index
    if (indices.has(identity)) throw new Error(`Duplicate key "${identity}"`)
    indices.set(identity, index)
  })
  return indices
}

export function reconcileChildren(
  previous: readonly VNode[],
  next: readonly VNode[],
  visitor: ChildVisitor,
) {
  if (!previous.length && !next.length) return
  const previousIndices = indexChildren(previous)
  const nextIndices = indexChildren(next)
  const retained = new Set<number>()
  const additions: number[] = []

  // Compare while the DOM still has its original sibling indices.
  for (const [identity, nextIndex] of nextIndices) {
    const index = previousIndices.get(identity)
    if (index === undefined) {
      additions.push(nextIndex)
      continue
    }
    retained.add(index)
    visitor.compare(index, previous[index], next[nextIndex], nextIndex)
  }

  const order: number[] = []
  for (let i = previous.length - 1; i >= 0; i--) {
    if (!retained.has(i)) visitor.remove(i)
    else order.push(i)
  }
  moveChildren(order.reverse(), retained, visitor.move)
  for (const index of additions) visitor.create(index, next[index])
}
