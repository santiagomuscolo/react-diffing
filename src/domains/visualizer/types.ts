import type { NodePath } from '../reconciler'

export interface TreeNode {
  label: string
  detail?: string
  path: NodePath
  text: boolean
  descendants: number
  folded: boolean
  x: number
  y: number
  parent?: TreeNode
}
