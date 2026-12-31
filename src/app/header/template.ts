import { icon } from '../icons'

export const headerTemplate = `
<header><div class="wrap">
  <h1><img src="/icon.webp" width="35" height="36" alt="" draggable="false">Diffing Lab</h1>
  <button id="commands" aria-label="{{nav.palette}}" aria-haspopup="dialog" aria-controls="palette" aria-keyshortcuts="Control+k Meta+k" title="{{nav.search}}">${icon('search')}<span>{{nav.commands}}</span><kbd>Ctrl K</kbd></button>
  <button id="help" aria-haspopup="dialog" aria-controls="tour">${icon('compass')}{{nav.tour}}</button>
  <a id="github" href="https://github.com/santiagomuscolo/react-diffing" target="_blank" rel="noopener noreferrer"
    aria-label="{{nav.github}}" title="{{nav.github}}"></a>
  <button id="theme"></button>
  <nav id="languages" aria-label="{{nav.language}}">
    <button lang="en" aria-label="English">EN</button><span aria-hidden="true">/</span>
    <button lang="es" aria-label="Español">ES</button>
  </nav>
</div></header>`
