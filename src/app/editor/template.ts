import { icon } from '../icons'

export const editorTemplate = `
<aside class="card code-panel">
  <h2>{{editor.title}} <button id="restore">${icon('reset')}{{editor.restore}}</button></h2>
  <div class="restore-feedback">
    <span id="restore-notice" role="status"></span>
    <button hidden id="undo-restore">{{editor.undo}}</button>
  </div>
  <div class="source">
    <textarea id="fallback" spellcheck="false" aria-label="{{editor.title}}"></textarea>
    <div id="monaco" hidden></div>
  </div>
  <div class="feedback" role="status"><span id="status">{{editor.live}}</span><span id="error"></span></div>
</aside>`
