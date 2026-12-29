import { metricsBar } from './metrics'
import { tourTemplate } from './tour/template'

import { icon } from './icons'

function panel(id: string, title: string) {
  return `<section class="diagram"><h2>${icon(id === 'live' ? 'dom' : 'tree')}${title}
    <button id="${id}-link" aria-pressed="false" title="Vincular zoom" aria-label="Vincular zoom">${icon('link')}</button>
    <button id="${id}-expand" aria-pressed="false" title="Pantalla completa" aria-label="Pantalla completa">${icon('expand')}</button>
    </h2>
    <div class="viewport"><div class="tree" id="${id}"></div>
      <button hidden class="minimap" aria-label="Navegar por el árbol" title="Centrar en esta zona"></button>
    </div>
    <div class="zoom" role="group" aria-label="Zoom de ${title}">
      <button id="${id}-zoom-out" aria-label="Alejar">${icon('minus')}</button>
      <button id="${id}-zoom-value" class="zoom-value" title="Volver al 100 %"></button>
      <button id="${id}-zoom-in" aria-label="Acercar">${icon('plus')}</button>
      <button id="${id}-zoom-fit" class="zoom-fit" title="Ajustar automáticamente">${icon('fit')}Ajustar</button>
    </div></section>`
}

export const template = `
<header><div class="wrap">
  <h1><img src="/icon.webp" width="35" height="36" alt="" draggable="false">Diffing Lab</h1>
  <button id="help" aria-haspopup="dialog" aria-controls="tour">${icon('compass')}Iniciar tour</button>
  <button id="theme"></button>
</div></header>
<main class="wrap workspace">
  <aside class="card code-panel">
    <h2>Código JSX <button id="restore">${icon('reset')}Restaurar</button></h2>
    <div class="source">
      <textarea id="fallback" spellcheck="false" aria-label="Código JSX"></textarea>
      <div id="monaco" hidden></div>
    </div>
    <div class="feedback" role="status"><span id="status">En vivo</span><span id="error"></span></div>
  </aside>
  <div class="results">
    <div class="card">
      <div class="trees">
      ${panel('virtual', 'Virtual DOM')}
      ${panel('live', 'DOM real')}
      </div>
      <div class="inspection">
        <div id="inspector" hidden><span></span><button aria-label="Cerrar selección">${icon('close')}</button></div>
        <small>Pasá el cursor por un nodo para inspeccionarlo. Hacé clic para fijarlo.</small>
      </div>
    </div>
    <section class="card changes-panel">
      <div class="change-heading"><h2>${icon('history')}Último cambio</h2>${metricsBar}</div>
      <div id="changes" aria-live="polite"></div>
    </section>
  </div>
</main>
${tourTemplate}`

