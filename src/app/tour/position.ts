const margin = 14
const gap = 20

export function positionTour(dialog: HTMLDialogElement, target: HTMLElement, scroll: boolean) {
  const card = dialog.querySelector<HTMLElement>('.tour-card')!
  const ring = dialog.querySelector<HTMLElement>('.spotlight')!
  const width = dialog.clientWidth
  const height = dialog.clientHeight
  if (!width || !height) return
  const box = card.getBoundingClientRect()
  const bounds = target.getBoundingClientRect()
  const right = width - bounds.right >= box.width + gap + margin
  const left = bounds.left >= box.width + gap + margin
  const side = right || left
  const room = height - 2 * margin - (side ? 0 : box.height + gap)

  if (scroll && (bounds.top < margin || bounds.bottom > margin + room)) {
    const offset = margin + Math.max(0, (room - bounds.height) / 2)
    window.scrollBy({ top: bounds.top - offset, behavior: 'instant' })
  }

  const rect = target.getBoundingClientRect()
  const centerX = (rect.left + rect.right - box.width) / 2
  const centerY = (rect.top + rect.bottom - box.height) / 2
  const clamp = (v: number, max: number) => Math.max(margin, Math.min(v, max - margin))
  const x = right ? rect.right + gap : left ? rect.left - box.width - gap : centerX
  const above = rect.top >= box.height + gap + margin && rect.bottom + box.height + gap + margin > height
  const y = side ? centerY : above ? rect.top - gap - box.height : rect.bottom + gap

  Object.assign(card.style, {
    left: clamp(x, width - box.width) + 'px',
    top: clamp(y, height - box.height) + 'px',
  })
  Object.assign(ring.style, {
    left: rect.left - 3 + 'px', top: rect.top - 3 + 'px',
    width: rect.width + 6 + 'px', height: rect.height + 6 + 'px',
  })
}
