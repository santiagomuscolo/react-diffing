import './style.css'
import { detectLanguage } from './i18n'
import { start } from './app/start'

detectLanguage()
const dispose = start(document.querySelector<HTMLElement>('#app')!)
if (import.meta.hot) import.meta.hot.dispose(dispose)
