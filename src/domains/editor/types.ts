export interface CodeEditor {
  replace(source: string): void
  mark(line: number, message: string): void
  highlight(range?: [number, number]): void
  setLanguage(): void
  focus(): void
  dispose(): void
}

export interface EditorOptions {
  host: HTMLElement
  source: string
  change: (value: string) => void
  inspect?: (offset: number | undefined, pin: boolean) => void
}
