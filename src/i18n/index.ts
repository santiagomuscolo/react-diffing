import { createInstance } from 'i18next'
import en from './dictionaries/en.json'
import es from './dictionaries/es.json'
import type { CountKey, Key, Language } from './types'

const i18n = createInstance()
const storageKey = 'diffing-lab:language'
void i18n.init({
  lng: 'es', fallbackLng: 'es', initAsync: false,
  resources: { en: { translation: en }, es: { translation: es } },
})

export function t(key: Key, values: Record<string, number> = {}) {
  return i18n.t(key, values)
}

export function plural(key: CountKey, count: number) {
  return i18n.t('history.' + key, { count })
}

export function detectLanguage() {
  let language: Language = navigator.language.split('-')[0] === 'en' ? 'en' : 'es'
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === 'en' || saved === 'es') language = saved
  } catch {}
  void i18n.changeLanguage(language)
}

export function currentLanguage() {
  return i18n.language
}

export function chooseLanguage(language: Language) {
  try { localStorage.setItem(storageKey, language) } catch {}
  if (language === currentLanguage()) return false
  void i18n.changeLanguage(language)
  return true
}
