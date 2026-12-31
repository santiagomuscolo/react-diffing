import { t } from '../../i18n'
import { positionTour } from './position'
import { steps } from './steps'

export function bindTour(app: HTMLElement, signal: AbortSignal) {
  const dialog = app.querySelector<HTMLDialogElement>('#tour')!
  const trigger = app.querySelector<HTMLButtonElement>('#help')!
  const next = dialog.querySelector<HTMLButtonElement>('#tour-next')!
  const back = dialog.querySelector<HTMLButtonElement>('#tour-back')!
  const skip = dialog.querySelector<HTMLButtonElement>('#tour-skip')!
  const targets = steps.map(step => app.querySelector<HTMLElement>(step.target)!)
  let index = 0
  let originalScroll = 0

  function reposition() {
    if (dialog.open) positionTour(dialog, targets[index], true)
  }

  function close() {
    window.removeEventListener('resize', reposition)
    dialog.close()
    trigger.focus({ preventScroll: true })
    if (window.scrollY !== originalScroll) window.scrollTo({ top: originalScroll, behavior: 'instant' })
  }

  function show(step: number) {
    if (step < 0 || step >= steps.length) return
    index = step
    const current = steps[index]
    const last = index === steps.length - 1
    dialog.dataset.step = current.id
    dialog.querySelector('#tour-counter')!.textContent = t('tour.step', { step: index + 1, total: steps.length })
    dialog.querySelectorAll('.tour-steps span').forEach((dot, i) => dot.classList.toggle('filled', i <= index))
    dialog.querySelector('#tour-title')!.textContent = current.title
    dialog.querySelector('#tour-text')!.textContent = current.text
    dialog.querySelector('#tour-hint span')!.textContent = current.hint
    next.querySelector('span')!.textContent = last ? t('tour.finish') : t('tour.next')
    skip.hidden = last
    back.disabled = index === 0
    reposition()
    if (back.disabled || document.activeElement !== back) next.focus({ preventScroll: true })
  }

  trigger.onclick = () => {
    originalScroll = window.scrollY
    dialog.showModal()
    show(0)
    window.addEventListener('resize', reposition, { signal })
  }
  next.onclick = () => index === steps.length - 1 ? close() : show(index + 1)
  back.onclick = () => show(index - 1)
  skip.onclick = close
  dialog.querySelector<HTMLButtonElement>('#tour-close')!.onclick = close
  dialog.onclick = event => { if (event.target === dialog) close() }
  dialog.oncancel = event => { event.preventDefault(); close() }
  dialog.onkeydown = event => {
    if (!['Escape', 'ArrowRight', 'ArrowLeft'].includes(event.key)) return
    event.stopPropagation()
    event.preventDefault()
    if (event.key === 'Escape') close()
    else show(index + (event.key === 'ArrowRight' ? 1 : -1))
  }
}
