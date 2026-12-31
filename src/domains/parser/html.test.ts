import { expect, it } from 'vitest'
import { h } from '../vdom'
import { parse } from './index'

it('supports form controls, JSX aliases, boolean and custom attributes', () => {
  expect(parse('<label htmlFor="q"><input id="q" maxLength={20} required readOnly={false} data-id="1" aria-hidden="true" /></label>'))
    .toEqual(h('label', { for: 'q' }, [h('input', {
      id: 'q', maxlength: 20, required: '', 'data-id': '1', 'aria-hidden': 'true',
    })]))
})

it.each([
  '<table><tbody><tr><td colSpan={2}>Precio</td></tr></tbody></table>',
  '<figure><img alt="Foto" width={80} /><figcaption>Texto</figcaption></figure>',
  '<form><button type="submit" disabled={true}>Guardar</button></form>',
  '<a href="/ejemplo" target="_blank">Ver</a>',
  '<details open><summary>Info</summary><progress value={2} max={4}/></details>',
])('accepts HTML in JSX: %s', source => expect(() => parse(source)).not.toThrow())

it.each([
  '<div href="x"/>', '<input>Texto</input>', '<img><span/></img>', '<wbr>Texto</wbr>',
  '<div class="a" className="b"/>', '<input required={false} required/>',
  '<input onfocus="x"/>', '<iframe/>', '<link/>', '<img src="https://example.org/a.png"/>',
  '<a href="javascript:alert(1)"/>', '<input placeholder/>', '<div constructor="x"/>',
])('rejects invalid or unsafe HTML: %s', source => expect(() => parse(source)).toThrow())
