# Diffing Lab

[English](README.md) · **Español** · [Abrir el laboratorio](https://react-diffing.vercel.app/)

Simulador didáctico de la reconciliación de React antes de Fiber. Al editar JSX se pueden comparar dos diagramas, seguir la identidad de un nodo y revisar las operaciones aplicadas al DOM. Está hecho con TypeScript, Vite y las API del navegador.

## Probalo en un minuto

Pegá este inventario en el editor y esperá a que se actualicen los dos árboles.

```jsx
<ul>
  <li key="sword">Espada</li>
  <li key="potion">Poción</li>
</ul>
```

1. Cambiá `Espada` por `Espada +1`. En **Último cambio** vas a ver una operación `TEXT` y cinco nodos reutilizados.
2. Invertí las dos filas en una sola edición, conservando las claves. Vas a ver un `MOVE`.
3. Sacá ambas claves, esperá a que se actualice el DOM y volvé a invertir las filas. Ahora vas a ver dos operaciones `TEXT`. Compará los resultados en **Historial**.

## Desarrollo

Con Bun instalado, ejecutá estos comandos desde la raíz del repositorio.

```sh
bun install --frozen-lockfile
bun run dev
```

| Comando | Uso |
| --- | --- |
| `bun run test:watch` | Desarrollar con Vitest en modo interactivo |
| `bun run test` | Correr la suite completa una vez |
| `bun run build` | Comprobar tipos en modo estricto y generar `dist/` |
| `bun run preview` | Revisar localmente la última compilación |

El despliegue es estático. Para configurar la URL pública de la tarjeta social, consultá [.env.example](.env.example).

## Cómo seguir una edición

El punto de entrada es [main.ts](src/main.ts). [start.ts](src/app/start.ts) conecta los módulos y devuelve una función de limpieza para cancelar tareas y liberar recursos al desmontar la aplicación.

1. [workspace.ts](src/app/editor/workspace.ts) recibe el texto del editor. [parseDocument](src/domains/parser/document.ts) produce un árbol virtual y las posiciones del código. Un error mantiene los últimos árboles válidos. El parser acepta un subconjunto de JSX sin ejecutar el código.
2. [simulation.ts](src/app/simulation.ts) conserva el último árbol aplicado al DOM y el borrador válido más reciente. [planUpdate](src/domains/reconciler/plan.ts) compara el nuevo árbol con el aplicado para obtener las mutaciones. Si hubo varias ediciones rápidas, también compara con el borrador para animar el cambio visible.
3. [visualizer.ts](src/domains/visualizer/visualizer.ts) actualiza el diagrama virtual y prepara la actualización del diagrama real. Cada edición válida cancela la espera anterior. La pausa de 350 ms es didáctica y se define en [constants.ts](src/app/constants.ts).
4. [reconcileDom](src/domains/renderer/reconcileDom.ts) aplica las operaciones a elementos reales en un contenedor separado. El diagrama derecho se dibuja leyendo ese DOM. El resultado incluye las métricas y los valores anteriores y nuevos.
5. [El panel de cambios](src/app/changes/panel.ts) muestra el resultado. [El historial](src/domains/history/index.ts) guarda en `sessionStorage` el último JSX válido y hasta 20 actualizaciones con mutaciones. El tema y el idioma se guardan en `localStorage`.

## Dónde hacer un cambio

| Necesidad | Archivos o carpetas |
| --- | --- |
| Ajustar las reglas de comparación, claves o movimientos | [vdom](src/domains/vdom) y [reconciler](src/domains/reconciler), en particular [diff.ts](src/domains/reconciler/diff.ts) y [reconcileChildren.ts](src/domains/reconciler/reconcileChildren.ts) |
| Cambiar el JSX admitido | [html](src/domains/html) comparte el catálogo y las restricciones con el [parser](src/domains/parser) y Monaco. Los límites del árbol viven en [constants.ts](src/domains/parser/constants.ts) |
| Modificar Monaco, autocompletado o temas | [domains/editor](src/domains/editor). La carga de Monaco es diferida y el área de texto funciona por sí sola |
| Cambiar la interfaz del editor, los errores o Deshacer | [app/editor](src/app/editor) |
| Ajustar nodos y ramas, zoom, selección o animaciones | [visualizer](src/domains/visualizer) agrupa esas funciones en `tree/`, `canvas/`, `inspection/` y `transitions/` |
| Agregar un comando o un atajo | [commands.ts](src/app/palette/commands.ts) define el registro, [actions.ts](src/app/palette/actions.ts) ejecuta las acciones y [shortcuts.ts](src/app/palette/shortcuts.ts) vincula el teclado |
| Cambiar títulos, botones o paneles | [app/template.ts](src/app/template.ts) compone las plantillas de cada sección. [style.css](src/style.css) ordena los estilos compartidos y locales |
| Traducir textos | [Diccionarios ES y EN](src/i18n/dictionaries). Las plantillas usan `{{grupo.clave}}` y las vistas dinámicas usan `t()` o `plural()` |

## Pruebas

Las pruebas unitarias viven junto al módulo que verifican. Las de integración usan [app/testing/setup.ts](src/app/testing/setup.ts) para montar una instancia aislada y desmontarla al finalizar. En esas pruebas, `edit(código)` deja el cambio pendiente y `edit(código, 350)` avanza el reloj simulado.

Para investigar una regresión, empezá por una prueba que la reproduzca. Por ejemplo, `bun run test src/app/diagrams/inspection.test.ts` cubre la selección durante reordenamientos. Los cambios de interfaz también se comprueban en navegador con Monaco cargado, ambos temas y una pantalla chica.
