# Diffing Lab

**English** · [Español](README.es.md) · [Open the playground](https://react-diffing.vercel.app/)

What happens when you change a single line of JSX? Diffing Lab simulates React’s pre-Fiber reconciliation algorithm. Edit JSX, compare the virtual and real DOM trees side by side, and see which nodes keep their identity. Built with TypeScript, Vite, and browser APIs.

## Try it in a minute

Paste this inventory into the editor and wait for both trees to update.

```jsx
<ul>
  <li key="sword">Sword</li>
  <li key="potion">Potion</li>
</ul>
```

1. Change `Sword` to `Sword +1`. **Latest change** shows one `TEXT` operation and five reused nodes.
2. Swap the two rows in a single edit, keeping their keys. You’ll see one `MOVE`.
3. Remove both keys, wait for the DOM to update, then swap the rows again. This time you’ll see two `TEXT` operations. Compare the results in **History**.

## Development

With Bun installed, run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run dev
```

| Command | Purpose |
| --- | --- |
| `bun run test:watch` | Run Vitest in watch mode |
| `bun run test` | Run the full suite once |
| `bun run build` | Check types in strict mode and build into `dist/` |
| `bun run preview` | Preview the latest build locally |

The build is static. See [.env.example](.env.example) to configure the public URL for the social preview card.

## How an edit reaches the DOM

[main.ts](src/main.ts) is the entry point. [start.ts](src/app/start.ts) connects the modules and returns a cleanup function that cancels pending work and releases resources when the app unmounts.

1. [workspace.ts](src/app/editor/workspace.ts) receives the editor text. [parseDocument](src/domains/parser/document.ts) builds a virtual tree and maps nodes to source ranges. The parser accepts a subset of JSX without executing code. Invalid input leaves the last valid trees visible.
2. [simulation.ts](src/app/simulation.ts) tracks the last committed tree and the latest valid draft. [planUpdate](src/domains/reconciler/plan.ts) compares the new tree with the committed one to determine DOM mutations. During rapid edits, it also compares against the draft to animate the visible changes.
3. [visualizer.ts](src/domains/visualizer/visualizer.ts) updates the virtual tree and prepares the real DOM diagram. Each valid edit restarts the 350 ms delay defined in [constants.ts](src/app/constants.ts). The simulator adds this pause so you can see the two stages.
4. [reconcileDom](src/domains/renderer/reconcileDom.ts) applies the operations to actual elements in a separate container. The right diagram reads from that DOM. The result includes metrics and before-and-after values.
5. [The changes panel](src/app/changes/panel.ts) displays the result. [History](src/domains/history/index.ts) stores the latest valid JSX and up to 20 updates with mutations in `sessionStorage`. Theme and language preferences live in `localStorage`.

## Where to make changes

| Task | Files and directories |
| --- | --- |
| Adjust comparison rules, keys, or moves | [vdom](src/domains/vdom) and [reconciler](src/domains/reconciler), especially [diff.ts](src/domains/reconciler/diff.ts) and [reconcileChildren.ts](src/domains/reconciler/reconcileChildren.ts) |
| Change supported JSX | [html](src/domains/html) shares the element catalog and restrictions with the [parser](src/domains/parser) and Monaco. Tree limits live in [constants.ts](src/domains/parser/constants.ts) |
| Customize Monaco, completions, or themes | [domains/editor](src/domains/editor) loads Monaco lazily and provides a standalone textarea fallback |
| Change the editor UI, errors, or undo behavior | [app/editor](src/app/editor) |
| Adjust nodes, branches, zoom, selection, or animation | [visualizer](src/domains/visualizer) groups these features into `tree/`, `canvas/`, `inspection/`, and `transitions/` |
| Add a command or shortcut | [commands.ts](src/app/palette/commands.ts) defines the registry, [actions.ts](src/app/palette/actions.ts) runs actions, and [shortcuts.ts](src/app/palette/shortcuts.ts) binds keys |
| Change headings, buttons, or panels | [app/template.ts](src/app/template.ts) assembles section templates. [style.css](src/style.css) orders shared and local styles |
| Translate UI text | [English and Spanish dictionaries](src/i18n/dictionaries). Templates use `{{group.key}}` and dynamic views use `t()` or `plural()` |

## Testing

Unit tests live next to the modules they cover. Integration tests use [app/testing/setup.ts](src/app/testing/setup.ts) to mount an isolated instance and dispose of it after each test. In these tests, `edit(code)` leaves the change pending and `edit(code, 350)` advances the simulated clock.

Start a regression fix with a test that reproduces the issue. For example, `bun run test src/app/diagrams/inspection.test.ts` covers selection during reordering. For UI changes, also check the app in a browser with Monaco loaded, in both themes and on a small screen.
