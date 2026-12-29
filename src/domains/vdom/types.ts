export type Key = string | number
export type Attributes = Readonly<Record<string, string | number>>
export type VNode = string | VElement

export interface VElement {
  readonly type: string
  readonly key?: Key
  readonly props: Attributes
  readonly children: readonly VNode[]
}
