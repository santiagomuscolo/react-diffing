import { t } from '../../i18n'
import type { NodePath } from '../reconciler'

export function address(path: NodePath) {
  return path.length ? path.map(index => '[' + index + ']').join('') : t('tree.root')
}
