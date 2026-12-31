import { createHistory } from '../domains/history'
import { bindVisualizer } from '../domains/visualizer'
import { initialSource, isInitialSource } from '../examples/initial'
import { bindLanguage } from './header/language'
import { bindChanges } from './changes/panel'
import { bindWorkspace } from './editor/workspace'
import { bindHistory } from './history/history'
import { bindPalette } from './palette/palette'
import { createSimulation } from './simulation'
import { template } from './template'
import { bindTheme } from './header/theme'
import { bindTour } from './tour/tour'

export function start(app: HTMLElement, dom = document.createElement('div')) {
  const controller = new AbortController()
  const { signal } = controller
  app.innerHTML = template
  bindLanguage(app)
  bindTour(app, signal)
  bindTheme(app.querySelector('#theme')!)
  bindPalette(app, signal)

  const history = createHistory(initialSource())
  if (isInitialSource(history.source)) history.remember(initialSource())
  const refreshHistory = bindHistory(app, history, signal)
  const showChanges = bindChanges(app, !history.entries.length && isInitialSource(history.source), signal)
  const visualizer = bindVisualizer(app, path => workspace.highlight(path), signal)
  const simulation = createSimulation(dom, visualizer, result => {
    showChanges(result)
    if (!result.records.length) return
    history.record(result)
    refreshHistory()
  })

  const workspace = bindWorkspace(app, {
    signal,
    source: history.source,
    resetSimulation: simulation.reset,
    select: visualizer.select,
    update(document, synced) {
      history.remember(document.source)
      simulation.update(document, synced)
    },
  })
  workspace.initialize()

  return function dispose() {
    controller.abort()
    simulation.dispose()
    workspace.dispose()
    visualizer.dispose()
    app.replaceChildren()
  }
}
