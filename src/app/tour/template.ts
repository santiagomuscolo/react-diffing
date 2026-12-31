import { icon } from '../icons'
import { steps } from './steps'

export const tourTemplate = `
<dialog id="tour" aria-labelledby="tour-title" aria-describedby="tour-text">
  <div class="spotlight" aria-hidden="true"></div>
  <section class="tour-card">
    <div class="tour-heading">
      <span id="tour-counter"></span>
      <div class="tour-steps" aria-hidden="true">${steps.map(() => '<span></span>').join('')}</div>
      <button id="tour-close" aria-label="{{tour.close}}">${icon('close')}</button>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <h2 id="tour-title"></h2>
      <p id="tour-text"></p>
      <p id="tour-hint">${icon('idea')}<span></span></p>
    </div>
    <div class="tour-actions">
      <button id="tour-skip">{{tour.skip}}</button>
      <button id="tour-back" aria-label="{{tour.back}}" title="{{tour.back}}">${icon('back')}</button>
      <button id="tour-next" autofocus><span></span>${icon('forward')}</button>
    </div>
  </section>
</dialog>`
