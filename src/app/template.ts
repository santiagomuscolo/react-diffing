import { changesTemplate } from './changes/template'
import { diagramsTemplate } from './diagrams/template'
import { editorTemplate } from './editor/template'
import { headerTemplate } from './header/template'
import { paletteTemplate } from './palette/template'
import { tourTemplate } from './tour/template'

export const template = `
${headerTemplate}
<main class="wrap workspace">
  ${editorTemplate}
  <div class="results">
    ${diagramsTemplate}
    ${changesTemplate}
  </div>
</main>
${tourTemplate}
${paletteTemplate}`
