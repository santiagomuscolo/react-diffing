import type { Mutation } from '../reconciler'

/** Project affected paths into the final VDOM before the preview is patched. */
export function changedPaths(changes: readonly Mutation[]) {
  const paths: { target: number[]; type: Mutation['type'] }[] = []
  for (const change of changes) {
    const { path, type } = change
    if (type !== 'MOVE' && type !== 'CREATE' && type !== 'REMOVE') {
      paths.push({ target: [...path], type })
      continue
    }

    const parent = path.slice(0, -1)
    const depth = parent.length
    const index = path[depth]
    // Subsequent sibling operations can shift a previously highlighted subtree.
    for (const { target } of paths) {
      if (target.length <= depth || !parent.every((n, i) => target[i] === n)) continue
      if (type === 'MOVE' && target[depth] === index) {
        target[depth] = change.toIndex
        continue
      }
      if (type !== 'CREATE' && target[depth] > index) target[depth]--
      if (type === 'CREATE' && target[depth] >= index) target[depth]++
      if (type === 'MOVE' && target[depth] >= change.toIndex) target[depth]++
    }
    if (type === 'REMOVE') paths.push({ target: parent, type })
    else paths.push({ target: [...parent, type === 'MOVE' ? change.toIndex : index], type })
  }
  return new Map(paths.map(({ target, type }) => [target.join('.'), type]))
}
