import { parse } from './parse'

export function parseDocument(source: string) {
  const lines = new Map<string, number>()
  const ranges = new Map<string, [number, number]>()
  const tree = parse(source, lines, ranges)

  function pathAt(offset: number) {
    let path: string | undefined
    for (const [id, [start, end]] of ranges) {
      if (offset >= start && offset < end) path = id
    }
    return path
  }

  return { source, tree, lines, ranges, pathAt }
}

export type ParsedDocument = ReturnType<typeof parseDocument>
