import type { Attributes, VNode } from '../vdom'
import type { EventType } from './constants'

/** Child indices from the root, including text nodes. The root itself is []. */
export type NodePath = readonly number[]

export interface ChildVisitor {
  compare(index: number, before: VNode, after: VNode, nextIndex: number): void
  create(index: number, node: VNode): void
  remove(index: number): void
  move(from: number, to: number): void
}

export interface PropChanges {
  readonly set: Attributes
  readonly remove: readonly string[]
}

export type Mutation = Readonly<
  | { type: typeof EventType.Move; path: NodePath; toIndex: number }
  | { type: typeof EventType.Create; path: NodePath; node: VNode }
  | { type: typeof EventType.Remove; path: NodePath }
  | { type: typeof EventType.Update; path: NodePath; changes: PropChanges }
  | { type: typeof EventType.Text; path: NodePath; value: string }
  | { type: typeof EventType.Replace; path: NodePath; node: VNode }
>

export interface Comparison {
  readonly type: typeof EventType.Compare
  readonly path: NodePath
  /** Only present when the node occupies a different path in the new VDOM. */
  readonly nextPath?: NodePath
}

export type DiffEvent = Comparison | Mutation
