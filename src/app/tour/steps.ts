import { t } from '../../i18n'
import { DOM_DELAY_MS } from '../constants'

export const steps = [
  {
    id: 'editor', target: '.code-panel', get title() { return t('tour.editortitle') },
    get text() { return t('tour.editortext') },
    get hint() { return t('tour.editorhint') },
  },
  {
    id: 'virtual', target: '#virtual', get title() { return t('tour.virtualtitle') },
    get text() { return t('tour.virtualtext') },
    get hint() { return t('tour.virtualhint') },
  },
  {
    id: 'live', target: '#live', get title() { return t('tour.livetitle') },
    get text() { return t('tour.livetext', { delay: DOM_DELAY_MS }) },
    get hint() { return t('tour.livehint') },
  },
  {
    id: 'changes', target: '.changes-panel', get title() { return t('tour.changestitle') },
    get text() { return t('tour.changestext') },
    get hint() { return t('tour.changeshint') },
  },
] as const
