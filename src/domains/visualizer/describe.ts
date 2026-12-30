import type { Mutation, NodePath } from '../reconciler'

export function address(path: NodePath) {
  return path.length ? path.map(index => '[' + index + ']').join('') : 'raíz'
}

export function describe(event: Pick<Mutation, 'type'>) {
  switch (event.type) {
    case 'CREATE': return 'Se insertó el nodo junto con sus descendientes.'
    case 'MOVE': return 'Cambió la posición del nodo y se conservó su identidad.'
    case 'REMOVE': return 'El nodo dejó de estar en el árbol y se eliminó junto con sus descendientes.'
    case 'TEXT': return 'Solo cambió el contenido. Se conservó el mismo nodo de texto.'
    case 'UPDATE': return 'Se actualizaron los atributos del elemento sin reemplazarlo.'
    case 'REPLACE': return 'Cambió el tipo o la clave. Se reconstruyó toda la rama.'
  }
}
