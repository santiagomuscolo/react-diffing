import { currentLanguage } from '../i18n'

function inventory(message: string, sword: string, potion: string) {
  return `// ${message} ♡

<ul>
  <li key="sword">${sword}</li>
  <li key="potion">${potion}</li>
</ul>`
}

const spanish = inventory('Jueguen sin miedo. Con amor, Santi', 'Espada', 'Poción')
const english = inventory('Have fun experimenting! With love, Santi', 'Sword', 'Potion')

export function initialSource() {
  return currentLanguage() === 'en' ? english : spanish
}

export function isInitialSource(code: string) {
  return code === spanish || code === english
}
