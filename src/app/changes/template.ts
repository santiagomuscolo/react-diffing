import { icon } from '../icons'
import { metricsBar } from './metrics'

export const changesTemplate = `
<section class="card changes-panel">
  <div class="change-heading">
    <div class="history-tabs" role="tablist" aria-label="{{history.changes}}">
      <button role="tab" id="latest-tab" aria-controls="changes" aria-selected="true">${icon('history')}{{history.latest}}</button>
      <button role="tab" id="history-tab" aria-controls="history" aria-selected="false" tabindex="-1">${icon('clock')}{{history.title}} <span id="history-count">0</span></button>
    </div>
    ${metricsBar}
    <button hidden id="clear-history" title="{{history.clearAll}}" aria-label="{{history.clearAll}}">${icon('trash')}{{history.clear}}</button>
  </div>
  <div id="changes" role="tabpanel" aria-labelledby="latest-tab" aria-live="polite"></div>
  <div id="history" role="tabpanel" aria-labelledby="history-tab" hidden></div>
</section>`
