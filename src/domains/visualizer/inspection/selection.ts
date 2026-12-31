import type { Pairing } from '../transitions/matches'

export interface Selection {
  side: 'virtual' | 'live'
  path: string
  pinned: boolean
}

export function selectionPaths({ side, path }: Selection, pending?: Pairing) {
  return {
    virtualPath: side === 'live' && pending ? pending.toVirtual.get(path) : path,
    livePath: side === 'virtual' && pending ? pending.toLive.get(path) : path,
  }
}

export function followPin(selected: Selection | undefined, pending: Pairing | undefined, edits: Pairing): Selection | undefined {
  if (!selected?.pinned) return
  const { virtualPath } = selectionPaths(selected, pending)
  if (virtualPath === undefined) return
  const path = edits.toVirtual.get(virtualPath)
  if (path !== undefined) return { side: 'virtual', path, pinned: true }
}
