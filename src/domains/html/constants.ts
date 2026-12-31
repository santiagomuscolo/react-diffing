export const blockedTags = new Set([
  'applet', 'base', 'bgsound', 'embed', 'frame', 'frameset', 'iframe', 'link',
  'math', 'meta', 'object', 'script', 'style', 'svg',
])

export const blockedAttributes = new Set([
  'action', 'background', 'formaction', 'is', 'manifest', 'ping', 'poster',
  'src', 'srcdoc', 'srcset', 'style',
])

export const jsxAliases = new Map([
  ['className', 'class'], ['htmlFor', 'for'], ['acceptCharset', 'accept-charset'],
  ['autoComplete', 'autocomplete'], ['autoFocus', 'autofocus'], ['colSpan', 'colspan'],
  ['contentEditable', 'contenteditable'], ['dateTime', 'datetime'], ['inputMode', 'inputmode'],
  ['maxLength', 'maxlength'], ['minLength', 'minlength'], ['readOnly', 'readonly'],
  ['rowSpan', 'rowspan'], ['spellCheck', 'spellcheck'], ['tabIndex', 'tabindex'],
])

export const booleanAttributes = new Set([
  'allowfullscreen', 'async', 'autofocus', 'autoplay', 'checked', 'controls', 'default',
  'defer', 'disabled', 'formnovalidate', 'hidden', 'inert', 'ismap', 'itemscope',
  'loop', 'multiple', 'muted', 'nomodule', 'novalidate', 'open', 'playsinline',
  'readonly', 'required', 'reversed', 'selected',
])
