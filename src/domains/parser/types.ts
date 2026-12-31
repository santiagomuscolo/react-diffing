export interface SyntaxNode {
  start: number
  end: number
  type: string
  loc: { start: { line: number } }
  name?: string
  value?: string | number | boolean
  expression?: SyntaxNode
  openingElement?: {
    name: SyntaxNode
    attributes: AttributeNode[]
  }
  children?: SyntaxNode[]
}
export interface AttributeNode {
  type: string
  name?: SyntaxNode
  value?: SyntaxNode
  loc: SyntaxNode['loc']
}
