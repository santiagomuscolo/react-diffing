export function minimap(host: HTMLElement) {
  const map = host.parentElement!.querySelector<HTMLButtonElement>('.minimap')!
  const cursor = document.createElement('span')
  let source: SVGSVGElement | undefined

  function position() {
    if (map.hidden) return
    const w = host.scrollWidth
    const h = host.scrollHeight
    cursor.style.left = host.scrollLeft / w * 100 + '%'
    cursor.style.top = host.scrollTop / h * 100 + '%'
    cursor.style.width = host.clientWidth / w * 100 + '%'
    cursor.style.height = host.clientHeight / h * 100 + '%'
  }

  host.addEventListener('scroll', position)
  map.onclick = event => {
    const rect = map.getBoundingClientRect()
    const x = event.detail ? (event.clientX - rect.left) / rect.width : 0.5
    const y = event.detail ? (event.clientY - rect.top) / rect.height : 0.5
    host.scrollLeft = x * host.scrollWidth - host.clientWidth / 2
    host.scrollTop = y * host.scrollHeight - host.clientHeight / 2
  }
  return (svg: SVGSVGElement) => {
    map.hidden = !host.clientWidth || (host.scrollWidth <= host.clientWidth && host.scrollHeight <= host.clientHeight)
    if (map.hidden) return
    if (source !== svg) {
      source = svg
      const miniature = svg.cloneNode(true) as SVGSVGElement
      miniature.setAttribute('aria-hidden', 'true')
      miniature.setAttribute('preserveAspectRatio', 'none')
      miniature.querySelectorAll('text, title, [data-fold]').forEach(el => el.remove())
      miniature.querySelectorAll('g, path').forEach(el => {
        for (const attr of ['tabindex', 'role', 'aria-label', 'data-path', 'data-edge', 'class']) el.removeAttribute(attr)
      })
      map.replaceChildren(miniature, cursor)
    }
    position()
  }
}
