export type InputErrorCode =
  | 'long' | 'single' | 'invalid' | 'simplify'
  | 'tags' | 'attribute' | 'children' | 'duplicate'

export class InputError extends Error {
  readonly code: InputErrorCode
  readonly line: number
  readonly detail: string

  constructor(code: InputErrorCode, line: number, detail = '') {
    super(code)
    this.code = code
    this.line = line
    this.detail = detail
  }
}
