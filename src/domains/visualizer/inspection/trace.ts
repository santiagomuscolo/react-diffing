export function trace(host: HTMLElement, path: string, pinned: boolean) {
  let current = path
  let found = false
  while (true) {
    const group = host.querySelector(`[data-path="${current}"]`)
    if (group) {
      group.classList.add(found ? 'ancestor' : 'inspected')
      if (!found && pinned) group.classList.add('pinned')
      found = true
      host.querySelector(`[data-edge="${current}"]`)?.classList.add('route')
    }
    if (!current) break
    current = current.split('.').slice(0, -1).join('.')
  }
  return !host.querySelector(`[data-path="${path}"]`)
}
