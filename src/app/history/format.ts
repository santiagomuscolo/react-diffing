import type { HistoryEntry } from '../../domains/history'

const labels = {
  MOVE: ['movimiento', 'movimientos'], TEXT: ['cambio de texto', 'cambios de texto'],
  UPDATE: ['cambio de atributos', 'cambios de atributos'], CREATE: ['inserción', 'inserciones'],
  REPLACE: ['reemplazo', 'reemplazos'], REMOVE: ['eliminación', 'eliminaciones'],
}

export function summary({ records, metrics }: HistoryEntry) {
  const type = records[0].change.type
  const names = records.every(record => record.change.type === type) ? labels[type] : ['mutación', 'mutaciones']
  const reused = metrics.reused === 1 ? '1 nodo reutilizado' : metrics.reused + ' nodos reutilizados'
  return records.length + ' ' + names[records.length === 1 ? 0 : 1] + ' · ' + reused
}

