export function bindNodeEvents(
  host: HTMLElement,
  select: (path: string, pin: boolean) => void,
  leave: () => void,
) {
  function handle(event: Event) {
    const group = (event.target as Element).closest<SVGElement>('[data-path]')
    if (!group || (event as MouseEvent).detail === 2) return
    const pin = event.type === 'click' || event.type === 'keydown'
    select(group.dataset.path!, pin)
  }
  host.onmouseover = handle
  host.addEventListener('focusin', handle)
  host.onclick = handle
  host.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handle(event)
    }
  }
  for (const type of ['mouseout', 'focusout']) {
    host.addEventListener(type, event => {
      const group = (event.target as Element).closest('[data-path]')
      const next = (event as MouseEvent).relatedTarget
      if (group && !(next instanceof Node && group.contains(next))) leave()
    })
  }
}
