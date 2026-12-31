import type { VNode } from '../vdom'
import { EventType } from './constants'
import { diff } from './diff'

export function planUpdate(mounted: VNode | undefined, draft: VNode | undefined, next: VNode) {
  const events = mounted === undefined ? [] : diff(mounted, next)
  const changes = events.filter(event => event.type !== EventType.Compare)
  const virtualEvents = draft !== undefined && draft !== mounted ? diff(draft, next) : events
  const comparisons = events.length - changes.length
  return { events, virtualEvents, changes, comparisons }
}

export type UpdatePlan = ReturnType<typeof planUpdate>
