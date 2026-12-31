import type { DiffEvent } from '../../reconciler'

export function matches(events: readonly DiffEvent[]) {
  const toLive = new Map<string, string>()
  const toVirtual = new Map<string, string>()
  for (const event of events) {
    const oldPath = event.path.join('.')
    if (event.type === 'COMPARE') {
      const newPath = (event.nextPath ?? event.path).join('.')
      toLive.set(newPath, oldPath)
      toVirtual.set(oldPath, newPath)
    } else if (event.type === 'REPLACE') {
      toLive.delete(toVirtual.get(oldPath)!)
      toVirtual.delete(oldPath)
    }
  }
  return { toLive, toVirtual }
}

export type Pairing = ReturnType<typeof matches>
