import { expect, it } from 'vitest'
import { planUpdate } from '../reconciler'
import { h } from '../vdom'
import { reconcileDom } from './reconcileDom'

it('returns serializable records without carrying the inserted VDOM into history', () => {
  const container = document.createElement('div')
  const before = h('ul')
  const after = h('ul', {}, [h('li', { key: 'a' }, ['Pera'])])
  reconcileDom(container, planUpdate(undefined, undefined, before), undefined, before)
  const commit = reconcileDom(container, planUpdate(before, before, after), before, after)
  expect(commit.records).toEqual([{
    change: { type: 'CREATE', path: [0] },
    after: 'key="a"  <li>Pera</li>',
  }])
  expect(JSON.parse(JSON.stringify(commit))).toEqual(commit)
})
