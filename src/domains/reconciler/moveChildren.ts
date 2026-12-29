import type { ChildVisitor } from './types'

/** Both orders identify children by their original index before any DOM changes. */
export function moveChildren(
  liveOrder: number[],
  desiredOrder: ReadonlySet<number>,
  move: ChildVisitor['move'],
) {
  let lastPlacedIndex = -1
  let anchor = -1

  for (const index of desiredOrder) {
    if (index < lastPlacedIndex) {
      // Move this child after the last placed sibling. Its removal shifts the anchor left.
      const from = liveOrder.indexOf(index)
      const to = liveOrder.indexOf(anchor)
      liveOrder.splice(from, 1)
      liveOrder.splice(to, 0, index)
      move(from, to)
    } else {
      lastPlacedIndex = index
    }
    anchor = index
  }
}
