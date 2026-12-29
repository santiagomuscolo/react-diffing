import { DOM_DELAY_MS } from '../constants'

export const steps = [
  {
    id: 'editor', target: '.code-panel', title: 'Empezá por el JSX',
    text: 'Cambiá una palabra entre dos etiquetas. El editor actualiza los árboles mientras escribís y conserva la última versión válida si el código queda incompleto.',
    hint: 'Probá cambiar Pera por Kiwi en el ejemplo inicial.',
  },
  {
    id: 'virtual', target: '#virtual', title: 'Seguí el cambio en el Virtual DOM',
    text: 'El simulador compara el árbol anterior con el nuevo. Si solo cambiaste una palabra, vas a ver el nodo de texto resaltado en rosa.',
    hint: 'Pasá el cursor por un nodo para ubicarlo en el código. Hacé clic para fijarlo.',
  },
  {
    id: 'live', target: '#live', title: 'Observá el DOM real',
    text: `El simulador espera ${DOM_DELAY_MS} ms para que puedas distinguir la comparación de la actualización. Si cambiaste texto, se conserva el elemento que lo contiene.`,
    hint: 'Usá la rueda para acercarte o hacé doble clic en un nodo para centrarlo.',
  },
  {
    id: 'changes', target: '.changes-panel', title: 'Leé el último cambio',
    text: 'El rojo muestra el valor anterior y el verde, el nuevo. Cambiar Pera por Kiwi produce una mutación TEXT y conserva todos los nodos.',
    hint: 'Pasá el cursor por cada métrica para ver qué cuenta. Probá mover un elemento con key y mirá cuántos nodos se reutilizan.',
  },
] as const
