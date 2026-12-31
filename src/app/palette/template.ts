import { icon } from '../icons'

export const paletteTemplate = `
<div id="shortcut-feedback" role="status"></div>
<dialog id="palette" aria-label="{{nav.palette}}">
  <div class="command-field">
    ${icon('search')}
    <input id="command-search" autofocus autocomplete="off" spellcheck="false"
      placeholder="{{nav.find}}…" aria-label="{{nav.find}}" role="combobox"
      aria-controls="command-options" aria-expanded="true" aria-autocomplete="list">
    <button aria-label="{{nav.close}}">${icon('close')}</button>
  </div>
  <div id="command-options" role="listbox" aria-label="{{nav.commands}}"></div>
  <div id="command-status" role="status"></div>
  <footer><span><kbd>↑</kbd> <kbd>↓</kbd> {{nav.move}}</span><span><kbd>Enter</kbd> {{nav.run}}</span><span><kbd>Esc</kbd> {{nav.exit}}</span></footer>
</dialog>`
