import { icon } from '../icons'

function panel(id: string, title: string) {
  return `<section class="diagram"><h2>${icon(id === 'live' ? 'dom' : 'tree')}${title}
    <button id="${id}-link" aria-pressed="false" title="{{tree.link}}" aria-label="{{tree.link}}">${icon('link')}</button>
    <button id="${id}-expand" aria-pressed="false" title="{{tree.full}}" aria-label="{{tree.full}}">${icon('expand')}</button>
    </h2>
    <div class="viewport"><div class="tree" id="${id}"></div>
      <button hidden class="minimap" aria-label="{{tree.navigate}}" title="{{tree.center}}"></button>
    </div>
    <div class="zoom" role="group" aria-label="{{tree.zoom}} ${title}">
      <button id="${id}-zoom-out" aria-label="{{tree.out}}">${icon('minus')}</button>
      <button id="${id}-zoom-value" class="zoom-value" title="{{tree.reset}}"></button>
      <button id="${id}-zoom-in" aria-label="{{tree.in}}">${icon('plus')}</button>
      <button id="${id}-zoom-fit" class="zoom-fit" title="{{tree.auto}}">${icon('fit')}{{tree.fit}}</button>
    </div></section>`
}

export const diagramsTemplate = `
<div class="card">
  <div class="trees">
  ${panel('virtual', 'Virtual DOM')}
  ${panel('live', '{{tree.real}}')}
  </div>
  <div class="inspection">
    <div id="inspector" hidden>
      <nav aria-label="{{tree.hierarchy}}"></nav>
      <button aria-label="{{tree.close}}">${icon('close')}</button>
    </div>
    <small>{{tree.hint}}</small>
  </div>
</div>`
