import { metricsBar } from './metrics'
import { paletteTemplate } from './palette/template'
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
  <button id="commands" aria-label="Paleta de comandos" aria-haspopup="dialog" aria-controls="palette" aria-keyshortcuts="Control+k Meta+k" title="Buscar comandos">${icon('search')}<span>Comandos</span><kbd>Ctrl K</kbd></button>
  <button id="help" aria-haspopup="dialog" aria-controls="tour">${icon('compass')}Iniciar tour</button>
  <button id="theme"></button>
</div></header>
<main class="wrap workspace">
  <aside class="card code-panel">
    <h2>Código JSX <button id="restore">${icon('reset')}Restaurar</button></h2>
    <div class="restore-feedback">
      <span id="restore-notice" role="status"></span>
      <button hidden id="undo-restore">Deshacer</button>
    </div>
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
      <div class="change-heading">
        <div class="history-tabs" role="tablist" aria-label="Cambios del DOM">
          <button role="tab" id="latest-tab" aria-controls="changes" aria-selected="true">${icon('history')}Último cambio</button>
          <button role="tab" id="history-tab" aria-controls="history" aria-selected="false" tabindex="-1">${icon('clock')}Historial <span id="history-count">0</span></button>
        </div>
        ${metricsBar}
        <button hidden id="clear-history" title="Vaciar historial" aria-label="Vaciar historial">${icon('trash')}Vaciar</button>
      </div>
      <div id="changes" role="tabpanel" aria-labelledby="latest-tab" aria-live="polite"></div>
      <div id="history" role="tabpanel" aria-labelledby="history-tab" hidden></div>
    </section>
  </div>
</main>
${tourTemplate}
${paletteTemplate}`

