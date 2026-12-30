import { icon } from '../icons'

export const paletteTemplate = `
<div id="shortcut-feedback" role="status"></div>
<dialog id="palette" aria-label="Paleta de comandos">
  <div class="command-field">
    ${icon('search')}
    <input id="command-search" autofocus autocomplete="off" spellcheck="false"
      placeholder="Buscar un comando…" aria-label="Buscar un comando" role="combobox"
      aria-controls="command-options" aria-expanded="true" aria-autocomplete="list">
    <button aria-label="Cerrar paleta">${icon('close')}</button>
  </div>
  <div id="command-options" role="listbox" aria-label="Comandos"></div>
  <div id="command-status" role="status"></div>
  <footer><span><kbd>↑</kbd> <kbd>↓</kbd> Navegar</span><span><kbd>Enter</kbd> Ejecutar</span><span><kbd>Esc</kbd> Cerrar</span></footer>
</dialog>`
