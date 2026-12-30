import type { icon } from '../icons'

export interface Command {
  label: string
  symbol: Parameters<typeof icon>[0]
  aliases: string
  target: string
  shortcut: string
}

export function commands(get: (id: string) => HTMLElement): Command[] {
  const pressed = (id: string) => get(id).getAttribute('aria-pressed') === 'true'
  const linked = pressed('virtual-link')
  const dark = document.documentElement.dataset.theme === 'dark'
  return [
    { label: linked ? 'Desvincular zoom' : 'Vincular zoom', symbol: 'link', aliases: 'sincronizar paneles', target: 'virtual-link', shortcut: 'Alt+L' },
    { label: 'Ajustar Virtual DOM', symbol: 'tree', aliases: 'zoom vdom árbol', target: 'virtual-zoom-fit', shortcut: 'Alt+1' },
    { label: 'Ajustar DOM real', symbol: 'dom', aliases: 'zoom árbol', target: 'live-zoom-fit', shortcut: 'Alt+2' },
    { label: dark ? 'Activar modo claro' : 'Activar modo oscuro', symbol: dark ? 'sun' : 'moon', aliases: 'cambiar tema claro oscuro', target: 'theme', shortcut: 'Alt+T' },
    { label: 'Iniciar tour', symbol: 'compass', aliases: 'abrir guía ayuda', target: 'help', shortcut: 'Alt+G' },
    { label: 'Copiar código JSX', symbol: 'copy', aliases: 'compartir enlace portapapeles', target: 'copy', shortcut: 'Alt+C' },
    { label: 'Consultar historial', symbol: 'clock', aliases: 'abrir cambios anteriores', target: 'history-tab', shortcut: 'Alt+H' },
    { label: 'Ajustar ambos árboles', symbol: 'fit', aliases: 'zoom paneles', target: 'fit-both', shortcut: 'Alt+3' },
    ...['virtual', 'live'].map((side, index): Command => ({
      label: (pressed(side + '-expand') ? 'Salir de pantalla completa' : 'Pantalla completa') + (index ? ' · DOM real' : ' · Virtual DOM'),
      symbol: 'expand', aliases: 'ampliar maximizar', target: side + '-expand', shortcut: index ? 'Alt+R' : 'Alt+V',
    })),
  ]
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

export function filterCommands(items: Command[], query: string) {
  const words = normalize(query.trim()).split(/\s+/)
  return items.filter(item => {
    const text = normalize(item.label + ' ' + item.aliases)
    return words.every(word => text.includes(word))
  })
}

