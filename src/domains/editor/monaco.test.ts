// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'

it('reports edits immediately from a single Monaco model', async () => {
  const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} })
  const host = document.createElement('div')
  document.body.append(host)
  const { mountEditor } = await import('./monaco')
  const change = vi.fn()
  const editor = mountEditor({ host, source: '<p/>', change })
  editor.replace('<span/>')
  editor.highlight([0, 7])
  editor.highlight()
  expect(change).toHaveBeenCalledWith('<span/>')
  expect(host.querySelector('.monaco-editor')).not.toBeNull()
  document.documentElement.dataset.theme = 'dark'
  await Promise.resolve()
  const dark = host.querySelector('.monaco-editor.vs-dark')
  delete document.documentElement.dataset.theme
  editor.dispose()
  canvas.mockRestore()
  host.remove()
  vi.unstubAllGlobals()
  expect(dark).not.toBeNull()
}, 15000)
