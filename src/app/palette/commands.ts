import { t } from '../../i18n'
import type { icon } from '../icons'

const combiningMarksPattern = /\p{M}/gu
const searchWordSeparator = /\s+/

export interface Command {
  label: string
  symbol: Parameters<typeof icon>[0]
  aliases: string
  target: 'virtual-link' | 'virtual-zoom-fit' | 'live-zoom-fit' | 'theme' | 'help'
    | 'copy' | 'history-tab' | 'fit-both' | 'language' | 'virtual-expand' | 'live-expand'
  shortcut: `Alt+${string}`
}

export function commands(get: (id: string) => HTMLElement): Command[] {
  const pressed = (id: string) => get(id).getAttribute('aria-pressed') === 'true'
  const linked = pressed('virtual-link')
  const dark = document.documentElement.dataset.theme === 'dark'
  return [
    {
      target: 'virtual-link', shortcut: 'Alt+L', symbol: 'link',
      label: linked ? t('tree.unlink') : t('tree.link'), aliases: 'sincronizar paneles sync panels',
    },
    {
      target: 'virtual-zoom-fit', shortcut: 'Alt+1', symbol: 'tree',
      label: t('nav.virtual'), aliases: 'zoom vdom árbol tree',
    },
    {
      target: 'live-zoom-fit', shortcut: 'Alt+2', symbol: 'dom',
      label: t('nav.real'), aliases: 'zoom árbol tree',
    },
    {
      target: 'theme', shortcut: 'Alt+T', symbol: dark ? 'sun' : 'moon',
      label: dark ? t('nav.light') : t('nav.dark'), aliases: 'cambiar tema claro oscuro theme light dark',
    },
    {
      target: 'help', shortcut: 'Alt+G', symbol: 'compass',
      label: t('nav.tour'), aliases: 'abrir guía ayuda open guide help',
    },
    {
      target: 'copy', shortcut: 'Alt+C', symbol: 'copy',
      label: t('nav.copy'), aliases: 'compartir enlace portapapeles share link clipboard',
    },
    {
      target: 'history-tab', shortcut: 'Alt+H', symbol: 'clock',
      label: t('nav.history'), aliases: 'abrir cambios anteriores open previous changes',
    },
    {
      target: 'fit-both', shortcut: 'Alt+3', symbol: 'fit',
      label: t('nav.both'), aliases: 'zoom paneles panels',
    },
    {
      target: 'language', shortcut: 'Alt+I', symbol: 'language',
      label: t('nav.switch'), aliases: 'idioma language español english',
    },
    ...(['virtual', 'live'] as const).map((side, index): Command => ({
      label: (pressed(side + '-expand') ? t('tree.exit') : t('tree.full')) + (index ? ' · ' + t('tree.real') : ' · Virtual DOM'),
      symbol: 'expand', aliases: 'ampliar maximizar expand maximize', target: `${side}-expand`, shortcut: index ? 'Alt+R' : 'Alt+V',
    })),
  ]
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(combiningMarksPattern, '')
}

export function filterCommands(items: Command[], query: string) {
  const words = normalize(query.trim()).split(searchWordSeparator)
  return items.filter(item => {
    const text = normalize(item.label + ' ' + item.aliases)
    return words.every(word => text.includes(word))
  })
}
