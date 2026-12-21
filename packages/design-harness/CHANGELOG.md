# @boldare/design-harness

## 0.2.6

### Patch Changes

- [#43](https://github.com/boldare/design-harness/pull/43) [`faab466`](https://github.com/boldare/design-harness/commit/faab466ea7e1d758c284b16603217437105f17fd) Thanks [@grzehub](https://github.com/grzehub)! - The Figma library gives every component its own page, after a label page for its group (`——— Actions ———`), in the order of the inventory. On the page the component is documented: a header from the spec, the variants laid out as a matrix with a label on every row and column (the states as columns, the other axes as rows, an outer axis beside a bracket), and a table of what each value changes (`State=focus`, + `shadow.focus` on the track), inside a border, with dividers between the parts in the same colour. Names that someone types or that code reads (axes, values, tokens, the spec path) are set in mono, in `_Docs/code`, the library's one style of its own, made from the tokens' mono family and kept out of the published library. A library still on one `Components` page moves to the new layout at its next Figma step, once the designer agrees; the component sets are moved, not rebuilt, so instances keep their links.

- [#40](https://github.com/boldare/design-harness/pull/40) [`79be99f`](https://github.com/boldare/design-harness/commit/79be99fd3d374f76baaaf4b0bdd6ea2db5698250) Thanks [@grzehub](https://github.com/grzehub)! - The Figma library gets a cover: a `Cover` page first in the file, with one 1920 × 960 frame set as the file's thumbnail, drawn from the system's variables and text styles (the name, what the system is for, the colours that carry the look, and a status line with the date, the counts and the harness version). The status line is updated at every Figma step, and a library without a cover gets one at its next Figma step.

## 0.2.5

### Patch Changes

- [#38](https://github.com/boldare/design-harness/pull/38) [`95542bd`](https://github.com/boldare/design-harness/commit/95542bd68e3507613006a5ccbd1ee5595d8cc35c) Thanks [@grzehub](https://github.com/grzehub)! - A Figma development plugin, "design-harness: relayout text" (`adapters/figma/relayout-text/`), for brand fonts that only the designer's computer has: the Figma MCP lays such text out with a fallback, and the plugin lays every text of the file out again with the font. The Figma adapter says how to work with such a font: text styles made or finished by the designer, every text on a style, and the plugin after every session that changed text.

## 0.2.4

### Patch Changes

- [#36](https://github.com/boldare/design-harness/pull/36) [`581064b`](https://github.com/boldare/design-harness/commit/581064b6dbf1f75caa5807ce6f6343b06c578eff) Thanks [@grzehub](https://github.com/grzehub)! - The foundations read what a source's components use outside its tokens (paddings and radii typed by hand, colours off the palette, text with no style) and settle each value in the proposal: mapped to a token, a proposed token, or a decision. The source is never changed, and the new section of `docs/foundations.md` maps the old values to the tokens. The Figma adapter has the read-only tally for a Figma source.

## 0.2.3

### Patch Changes

- [#34](https://github.com/boldare/design-harness/pull/34) [`3cfc449`](https://github.com/boldare/design-harness/commit/3cfc4493a397c954b4915de3b13a14b57642120d) Thanks [@grzehub](https://github.com/grzehub)! - After the checks pass, the skill starts the describe-me viewer (`npm run dev`) in the background when it is not running, after a change and after the foundations, and the change report has a `Preview:` line with the address and what to open there.

## 0.2.2

### Patch Changes

- [#32](https://github.com/boldare/design-harness/pull/32) [`50155d7`](https://github.com/boldare/design-harness/commit/50155d73670d1410f4daba9eaa6a3323c21b1a0f) Thanks [@grzehub](https://github.com/grzehub)! - Fixes found building the first component of a real system: a token that points at a semantic colour (such as a shadow) follows the theme of a section with its own `data-theme`, and the default theme gets a `[data-theme]` block too; `check-states` reads `## Variants and states`, the heading of the spec template, as well as `## States`; the test and preview helpers no longer read spacing and stroke tokens a system may not have; the React adapter draws focus with an outline when the system's focus tokens are a colour and a stroke, or when the component has a shadow of its own.

## 0.2.1

### Patch Changes

- [#27](https://github.com/boldare/design-harness/pull/27) [`ea01d59`](https://github.com/boldare/design-harness/commit/ea01d59b06c2fa6ce3f0c0cb25ca0c43942deceb) Thanks [@grzehub](https://github.com/grzehub)! - The foundations proposal splits its open points into decisions (numbered, with options and a recommended one) and defaults (a value approved with the proposal unless the designer changes it), and its reply shows every open point instead of a selection. In Claude Code the decisions are asked with the question picker, the approval as the last question; without it they are listed so the designer can answer "1a, 2b". Figma and Claude Design are asked about after approval, not as open points.

- [#29](https://github.com/boldare/design-harness/pull/29) [`dec34e2`](https://github.com/boldare/design-harness/commit/dec34e2fb289797509798250fe4f4842e58a0a1c) Thanks [@grzehub](https://github.com/grzehub)! - `design-harness init` writes a `.gitignore` that also leaves out editor settings (`.idea/`, `.vscode/`).

- [#31](https://github.com/boldare/design-harness/pull/31) [`dc36f99`](https://github.com/boldare/design-harness/commit/dc36f997100f5ccf6df0d58c64b4026d36ebbc50) Thanks [@grzehub](https://github.com/grzehub)! - `design-harness init` writes a `CLAUDE.md`: changes go through the skill, `npm run check` closes them, the repository is in English, and commits are one short line with no body.

## 0.2.0

### Minor Changes

- [#25](https://github.com/boldare/design-harness/pull/25) [`21fcf86`](https://github.com/boldare/design-harness/commit/21fcf86114090c66a1539fd37fe2984e4f5e9631) Thanks [@grzehub](https://github.com/grzehub)! - Foundations first: in a system with no tokens yet, the skill asks for a source (a brand book, a Figma file, CSS) and never invents a look. From the source it writes a foundations proposal (`references/foundations.md`: every token with its value, usage and where it came from, the tokens the core rules need, contrast and open points) and stops at the `spec` and `tokens` gates. After approval it writes the tokens, the rules and the fonts, and the Figma adapter's new "Starting a library" builds the variables, styles and Foundations page, also for a Figma file given later. The sidebar has no Foundations group until a system has `src/foundations`, so a new system's check no longer warns, and `tokens.css` names its generator and a single theme correctly.

### Patch Changes

- [#23](https://github.com/boldare/design-harness/pull/23) [`f020611`](https://github.com/boldare/design-harness/commit/f02061112e6c3475005d6324db8d15087b85d89c) Thanks [@grzehub](https://github.com/grzehub)! - The skill puts a new component or screen in its group of the inventory table in the spec step, and starts a new group only as an open point for the designer. The Figma adapter keeps one section per group on the Components and Screens pages, in table order, and its check compares the sections of a page with the table.

## 0.1.0

### Minor Changes

- [#20](https://github.com/boldare/design-harness/pull/20) [`09f81dd`](https://github.com/boldare/design-harness/commit/09f81dd29ffe8e0024b52d5045ab89f87674935b) Thanks [@grzehub](https://github.com/grzehub)! - The first release: the design-harness skill, `design-harness init`, the CLI (`tokens`, `lint`, `states`, `claude-design`), the Vitest preset (`@boldare/design-harness/vitest`) and the test helpers (`@boldare/design-harness/test`). Anything below 1.0.0 may change its contracts and exports between minors; the changelog says when.
