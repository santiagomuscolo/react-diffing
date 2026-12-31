import type { ChildVisitor } from './types'

export function moveChildren(
  liveOrder: number[],
  desiredOrder: ReadonlySet<number>,
  move: ChildVisitor['move'],
) {
  let lastPlacedIndex = -1
  let anchor = -1

  for (const index of desiredOrder) {
    if (index < lastPlacedIndex) {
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
