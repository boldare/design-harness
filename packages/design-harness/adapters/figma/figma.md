# Figma

The system's Figma file is in `figma/library.json` (`outputs.figma.library` in the manifest): the file key and URL, the naming rules, the variable collections with their ids and modes, the pages, and every component's node ids. Read it first and never guess an id. A system without `outputs.figma` skips this step, unless the designer gives a file: then start the library ("Starting a library").

Use the Figma MCP `use_figma` tool and load the `figma-use` skill before the first call (and `figma-generate-library` for components). Calls are sequential, never parallel.

## Pages
- `Cover`: the first page, one frame that is the file's thumbnail ("Cover" below).
- `Foundations`: overview drawn from variables. Update it when you add a token family.
- A page per component. For every group of the components inventory (the Group column of `components/README.md`), in the order of the table: a label page `——— <Group> ———`, empty, which names the group in the list of pages, then one page per component of the group, named after it, in table order. What is on a component's page: "A component's page" below.
- `Screens`: after the last component page. One section per group of the screens inventory, named after the group, stacked top to bottom in the order of the table. Inside a group, one section per screen, in table order, with one row per theme (the first theme on top, then a clone with the colour collection set to each other mode).

A new component is a new page at its place in its group: `figma.createPage()`, then `figma.root.insertChild(index, page)`. A new group is a label page, followed by the pages of its components, at its place among the groups. A new screen goes into the section of its group, at its place in the table, and a new group of screens is a new section at its place among the groups: move the sections below it down, and grow the group section, so that nothing overlaps. `library.json` lists, per group, the label page and the component pages (`pages.Components.groups.<Group>`: `{ "pageId": "<label page>", "pages": { "<Name>": "<page id>" } }`), the frame on each component's page (`components.<Name>.frameId`), and the group sections of `Screens` with the sections in them (`pages.Screens.groups`).

A library still on one `Components` page, with a section per group, moves to a page per component at its next Figma step, once the designer agrees: ask it as a decision, because it changes the pages of the whole file. Move every component set (or component) onto its page with `appendChild`, never rebuild it: it keeps its id, and every instance keeps its link. Build the page around it and add the label pages. Then the `Components` page: removed when nothing is left on it, or else renamed `Overview` and put right after `Foundations`, with whatever else was on it, which the report names. Then update `library.json`.

## Helpers
Start every script with these, then build. They bind everything to variables and styles, which is the rule in Figma terms.

```js
const TSs = await figma.getLocalTextStylesAsync(); const TS = n => TSs.find(s => s.name === n);
await Promise.all(TSs.map(s => figma.loadFontAsync(s.fontName)));
const vars = await figma.variables.getLocalVariablesAsync();
const V = n => { const v = vars.find(x => x.name === n.replace(/\./g, '/')); if (!v) throw new Error('No variable ' + n); return v; };
const ESs = await figma.getLocalEffectStylesAsync(); const ES = n => ESs.find(s => s.name === n);
const P = (t, p) => figma.variables.setBoundVariableForPaint(p || { type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', V(t));
const fill = (n, t) => { n.fills = t ? [P(t)] : []; };
const stroke = (n, t, w) => { n.strokes = [P(t)]; n.setBoundVariable('strokeWeight', V(w || 'stroke.default')); };
const pad = (n, v, h) => { if (v) { n.setBoundVariable('paddingTop', V(v)); n.setBoundVariable('paddingBottom', V(v)); } if (h) { n.setBoundVariable('paddingLeft', V(h)); n.setBoundVariable('paddingRight', V(h)); } };
const radius = (n, t) => ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'].forEach(c => n.setBoundVariable(c, V(t)));
async function text(parent, chars, style, color, name) { const t = figma.createText(); await t.setTextStyleIdAsync(TS(style).id); t.characters = chars; fill(t, color); if (name) t.name = name; parent.appendChild(t); return t; }
const al = (dir, gap, name) => { const f = figma.createAutoLayout(dir, { name }); f.fills = []; f.clipsContent = false; if (gap) f.setBoundVariable('itemSpacing', V(gap)); return f; };
```

Icons: create an instance of the icon component from its page (`Icon/<name>` in the library), bind its width and height to the system's icon size tokens, and map each vector stroke with `P(colorToken, paint)` so the paint keeps its opacity.

## Variables
Use the collections listed in `figma/library.json`, by what each `holds`: dimensions (FLOAT) in one, colour primitives in another (hidden, scopes `[]`), and semantic colours as aliases with one mode per theme. Always set scopes, a description from the usage note, and code syntax as the library's `naming` says (WEB `var(--name)`, ANDROID camelCase).

## Reading a source file
When the foundations come from a Figma file, read it without changing it: the designer gives a copy, and nothing is written to it. First its variables and its text and effect styles. Then, with read-only `use_figma` scripts, one per page that holds components (in parallel), what its components use outside them, walking every component, component set and the frames inside them:
- a solid fill or stroke with no bound colour variable: its hex;
- a padding, item spacing or corner radius above 0 with no bound variable (`node.boundVariables`): its px;
- a text node with no text style (`textStyleId` empty): its family, size, weight and line height;
- an effect with no effect style.

Each script returns a tally, not the nodes: per value, the number of uses and the names of up to five components that use it. The foundations reference says what each value becomes.

## Starting a library
The foundations of a system that has no `figma/library.json` yet: right after the foundations are approved, or in a later session, when the designer gives a file for foundations that are already in the tokens file. The designer gives the file: an empty one, or the client's file with a page for the library. Create a new file with the MCP only when the designer asks, in the team and project they name. The repository is the source, so the library discovery of `figma-generate-library` (`get_libraries`, `search_design_system`) is not needed in an empty file.

1. Collections, named as here so every system reads the same:
   - `Primitives`: one mode, `Value`. Colour primitives, each with scopes `[]` and `hiddenFromPublishing`.
   - `Color`: one mode per theme, named after the theme's `name` in the tokens file (`Light`). Semantic colours as aliases of primitives.
   - `Dimensions`: one mode, `Value`. Spacing, radius, size, stroke and opacity (0-100, see "Pitfalls"). Duration and layer are code only.

   Scopes by role: surfaces `FRAME_FILL`, `SHAPE_FILL`; text `TEXT_FILL`; borders and focus rings `STROKE_COLOR` (plus `EFFECT_COLOR` when a shadow draws the ring); marks and icons `SHAPE_FILL`, `STROKE_COLOR`; spacing `GAP` (and `EFFECT_FLOAT` for an offset a shadow uses); radius `CORNER_RADIUS`; size `WIDTH_HEIGHT`; stroke `STROKE_FLOAT`; opacity `OPACITY`. A token with two roles gets both.
2. Text styles `<group>/<style>` from `type.groups`: `letterSpacing` in `em` becomes `PERCENT` times 100, `textTransform: uppercase` becomes `textCase: UPPER`, and the description is the usage note. Effect styles `Shadow/<name>` from `shadow`, parsed from the CSS value; a shadow colour with its own alpha stays a value, because binding it to an opaque variable drops the alpha. Load each font first; a font the file cannot load is an open point, not a substitute, or a local font ("A font only the designer's computer has").
3. Pages: rename the file's first page to `Foundations`, add `Cover` before it ("Cover" below), then, when the manifest has `frame`, `Screens`. The label pages and the component pages come with the first component of each group, before `Screens`. The Foundations page is drawn from the variables and styles, nothing typed by hand: per theme side by side, the semantic colours with their primitive, value and usage note; the primitives; one specimen per text style; the spacing, radius and size scales; the strokes, the focus ring and the disabled opacity; one sample per shadow. Its own layout (swatch size, bar thickness, gaps) takes space and size tokens, and its bars a semantic colour such as `text.secondary`, never a primitive.
4. `figma/library.json`, the shape every adapter reads:

```json
{
  "file": { "name": "<from the designer>", "key": "<key>", "url": "https://www.figma.com/design/<key>", "team": "<from the designer>", "project": "<from the designer>" },
  "naming": {
    "figmaVariable": "token name with '.' replaced by '/' (surface.page -> surface/page)",
    "web": "var(--<token name with '.' replaced by '-'>) (surface.page -> var(--surface-page))",
    "android": "camelCase of the token name (surface.page -> surfacePage)",
    "textStyle": "<type group>/<style name> (Text/body-sm)",
    "effectStyle": "Shadow/<name without 'shadow.'> (Shadow/overlay)"
  },
  "collections": {
    "Primitives": { "id": "VariableCollectionId:…", "modes": { "Value": "…" }, "holds": "color primitives, hidden from pickers" },
    "Color": { "id": "VariableCollectionId:…", "modes": { "Light": "…" }, "holds": "semantic colours, aliases of primitives" },
    "Dimensions": { "id": "VariableCollectionId:…", "modes": { "Value": "…" }, "holds": "space, radius, size, stroke, opacity" }
  },
  "syncedAt": "<YYYY-MM-DD>",
  "counts": { "primitives": 0, "semantic": 0, "dimensions": 0, "textStyles": 0, "effectStyles": 0 },
  "pages": {
    "Cover": { "pageId": "…", "frameId": "…" },
    "Foundations": { "pageId": "…", "rootFrameId": "…", "url": "…", "note": "…" },
    "Components": { "groups": {}, "note": "…" }
  },
  "components": {},
  "figmaNotes": []
}
```

   The plugin API cannot read the file's name, team or project: ask the designer, or leave them `null` and list them under Open. Then add `outputs: { figma: { library: figma/library.json } }` to the manifest, and record the file in the foundations.

Check: screenshot the cover and the Foundations page in every theme, and compare `counts` with the tokens file: primitives and semantic colours, the tokens of the Dimensions families, the text styles (without `_Docs/code`) and the shadows.

## Cover
The file's first page, `Cover`, holds one frame, `Cover`, 1920 × 960: the size of a Figma file thumbnail, the one size on it that is not a token. Set it as the thumbnail with `await figma.setFileThumbnailNodeAsync(frame)`, so the file is recognisable in the file browser. Everything on it comes from the system, as on the Foundations page:
- Fill `surface.page`, with the colour collection set to the first theme (`setExplicitVariableModeForCollection`). When the foundations name another theme as the brand's own look (a dark brand theme), use that mode.
- The system's name in its largest text style, and under it one line in a body style: what the system is for, from the opening lines of the foundations, or from the designer.
- A row of swatches of the semantic colours that carry the look (the action, the accent, the page and the text), bound to their variables, their size and gaps from size and space tokens.
- At the bottom, a status line in the smallest text style: `Updated <YYYY-MM-DD> · <N> components · <N> screens · design-harness <version>`, the version from `node_modules/@boldare/design-harness/package.json`.

Paddings and gaps take space tokens, and every text one of the system's text styles. Record the page and frame in `figma/library.json` (`pages.Cover`). A library without a `Cover` page gets one at its next Figma step.

## Components
- Variant names `Axis=value, Axis=value`, axes and values exactly as in the spec's states table.
- Combine with `figma.combineAsVariants`, give the set the fill `surface.page`, and put it on the component's page, laid out as "A component's page" says. Set the set's description to the spec's first sentence plus `Spec: components/<Name>/README.md`.
- Text and booleans that screens change become component properties (`Label`, `Description`).

## A component's page
The page holds one frame, named after the component, at the page's origin: a vertical auto-layout (`al`), padding and gap `space.8`, fill `surface.page`. The frame has a border, and a divider as wide as the frame separates its parts: both are lines as thick as `stroke.default` in the system's divider colour (the border token whose usage note names dividers, in Atlas `border.subtle`), the border drawn with `stroke`. Top to bottom:
1. The header, gap `space.2`: the name in a heading style, the spec's first sentence in a body style (`text.primary`), and "Spec: `components/<Name>/README.md`" in a small body style (`text.secondary`).
2. The states: the component set, with a label on every row and column, laid out by `statesMatrix` below, the axis names in `text.primary` and the values in `text.secondary`. The columns are the values of the last axis in the spec's heading ("Variants and states (Figma: Variant × State)"), usually State. The rows are the combinations of the other axes, the first one outermost; an outer axis labels its block of rows beside a bracket. Every axis keeps the spec's order of values. A combination the spec rules out is not a row (in Atlas, a `strong` Link exists only at body size), and a cell with no variant stays empty. Each variant sits at the top of its cell, and a row's label is level with the row's shortest variant, so that a taller variant (an open menu, a message under the field) hangs below its row.
3. The notes: a table with a row for every value the spec describes, a block of rows per axis (gap `space.4` between blocks, `space.2` between rows). A row holds the variant property as Figma names it (`State=focus`, `text.primary`), then what it changes, in the spec's words with its backticks, in a small body style (`text.secondary`): "+ `shadow.focus` on the track". The rows are aligned on the baseline, and the first column is as wide as its widest entry, so that the descriptions line up. A value the spec does not describe, such as `default`, gets no row.
4. The building blocks, if the component has any (in Atlas, `Select/Option`): each under its name in a strong body style, laid out by `statesMatrix` as well.

A component with no axes stands alone under the header, with no labels. Components kept separate (icons, swapped with INSTANCE_SWAP) stand in a wrapping auto-layout grid, gap `space.6`, each above its name. Lay the states out again whenever a variant is added, removed or changes size: `statesMatrix` replaces the labels it made before. A page built again keeps its component set, in its `States` frame, and replaces everything else on it.

Names that someone types or that code reads are set in mono, so that they read as exact values: the axes, the values and the variant properties, the tokens and styles in the notes, the icon names and the spec path. Inside a sentence the spec's backticks mark them, and `doc` sets them. The mono is `_Docs/code`, the library's one text style of its own, made by `docsStyle` with the first component page: the tokens' mono family (`type.families.mono`; without one, JetBrains Mono, recorded in `figmaNotes`) at the size, line height and letter spacing of the small body style. The underscore keeps it out of the published library, and the count of text styles leaves it out.

```js
// The library's mono style, made once. mono: the tokens' mono family; small: the small body style.
async function docsStyle(mono, small) {
  let s = TSs.find(x => x.name === '_Docs/code'); if (s) return s;
  const base = TS(small), font = { family: mono, style: 'Regular' }; await figma.loadFontAsync(font);
  s = figma.createTextStyle(); s.name = '_Docs/code'; s.fontName = font;
  s.fontSize = base.fontSize; s.lineHeight = base.lineHeight; s.letterSpacing = base.letterSpacing;
  s.description = 'Names in the documentation of the components: values, tokens, paths. Not one of the system\'s styles.';
  TSs.push(s); return s;
}
// Text whose `backticked` parts are set in _Docs/code.
async function doc(parent, chars, style, color, name) {
  const parts = chars.split('`'), t = await text(parent, parts.join(''), style, color, name);
  let at = 0; for (const [i, p] of parts.entries()) { if (i % 2 && p) await t.setRangeTextStyleIdAsync(at, at + p.length, TS('_Docs/code').id); at += p.length; }
  return t;
}
// A divider between the parts of the page. color: the system's divider colour (in Atlas border.subtle).
const divider = (parent, color) => { const r = figma.createRectangle(); r.name = 'Divider'; parent.appendChild(r); r.layoutSizingHorizontal = 'FILL'; r.setBoundVariable('height', V('stroke.default')); fill(r, color); return r; };

// axes: the spec's axes in its order, the columns last, each with its values in order:
//   [{ name: 'Variant', values: ['primary', 'quiet'] }, { name: 'State', values: ['default', 'focus', 'disabled', 'loading'] }]
// parent: the page's frame, holding the header.
async function statesMatrix(set, axes, parent) {
  const num = n => Object.values(V(n).valuesByMode)[0];
  const gap = num('space.6'), pad = num('space.4'), near = num('space.4'), line = num('space.2');
  let m = set.parent;
  if (m.type === 'FRAME' && m.name === 'States') m.children.filter(n => n.id !== set.id).forEach(n => n.remove());
  else { m = figma.createFrame(); m.name = 'States'; m.fills = []; m.clipsContent = false; parent.appendChild(m); m.appendChild(set); }
  const T = async (s, color) => text(m, s, '_Docs/code', color || 'text.secondary');
  const cols = axes[axes.length - 1], outer = axes.slice(0, -1), vp = v => v.variantProperties;
  const inRow = (v, c) => outer.every((a, i) => vp(v)[a.name] === c[i]);
  const rows = outer.reduce((acc, a) => acc.flatMap(c => a.values.map(x => [...c, x])), [[]]).filter(c => set.children.some(v => inRow(v, c)));
  const cell = (c, x) => set.children.find(v => inRow(v, c) && vp(v)[cols.name] === x);
  const title = await T(cols.name, 'text.primary'), heads = [];
  for (const x of cols.values) heads.push(await T(x));
  const h = Math.max(title.height, heads[0].height), top = 2 * h + line + near;
  const colW = cols.values.map((x, k) => Math.max(heads[k].width, ...rows.map(c => cell(c, x)?.width || 0)));
  const hs = c => cols.values.map(x => cell(c, x)?.height).filter(Boolean);
  const rowH = rows.map(c => Math.max(h, ...hs(c))), rowLow = rows.map(c => Math.max(h, Math.min(...hs(c))));
  const at = (sizes, i) => pad + sizes.slice(0, i).reduce((s, w) => s + w + gap, 0);
  const colX = colW.map((_, k) => at(colW, k)), rowY = rowH.map((_, r) => at(rowH, r));
  set.layoutMode = 'NONE';
  rows.forEach((c, r) => cols.values.forEach((x, k) => { const v = cell(c, x); if (v) { v.x = colX[k]; v.y = rowY[r]; } }));
  set.resizeWithoutConstraints(at(colW, colW.length) - gap + pad, at(rowH, rowH.length) - gap + pad);
  let x = 0;
  for (const [i, a] of outer.entries()) {
    const blocks = [];
    rows.forEach((c, r) => { const k = c.slice(0, i + 1).join('|'), b = blocks.at(-1); if (b && b.k === k) b.r1 = r; else blocks.push({ k, v: c[i], r0: r, r1: r }); });
    const name = await T(a.name, 'text.primary');
    for (const b of blocks) { b.t = await T(b.v); b.y0 = top + rowY[b.r0]; b.y1 = top + rowY[b.r1] + (i === outer.length - 1 ? rowLow : rowH)[b.r1]; }
    const w = Math.max(name.width, ...blocks.map(b => b.t.width));
    name.x = x + w - name.width; name.y = h + line;
    for (const b of blocks) { b.t.x = x + w - b.t.width; b.t.y = (b.y0 + b.y1 - b.t.height) / 2; }
    x += w + near;
    if (i === outer.length - 1) continue;
    for (const b of blocks) {
      const br = figma.createFrame(); br.name = 'Bracket'; br.fills = []; m.appendChild(br);
      br.resize(line, b.y1 - b.y0); br.x = x; br.y = b.y0; br.strokes = [P('text.secondary')]; br.strokeAlign = 'INSIDE';
      ['strokeTopWeight', 'strokeLeftWeight', 'strokeBottomWeight'].forEach(f => br.setBoundVariable(f, V('stroke.default'))); br.strokeRightWeight = 0;
    }
    x += line + near;
  }
  set.x = x; set.y = top;
  title.x = x + colX[0]; title.y = 0;
  heads.forEach((t, k) => { t.x = x + colX[k]; t.y = h + line; });
  m.resize(x + set.width, top + set.height);
  return m;
}
```

## A font only the designer's computer has
The MCP loads the fonts the file can reach: Google fonts and the organisation's shared fonts. A brand font installed only on the designer's computer (a Figma plan without shared fonts) does not load, and the MCP lays its text out with a fallback. The file keeps that layout until a computer with the font opens the text again. Do not substitute the font:
1. Text styles: the designer creates them in the Figma desktop app, with the names and values of the tokens file, or you create them on a font the file can load and the designer changes their family to the brand font. Ask which, and record the font in `figmaNotes` of `figma/library.json`, so later sessions know.
2. Every text takes one of the system's text styles (`setTextStyleIdAsync`). Never set `fontName` on a node.
3. After a session that added or changed text, the report's Open line asks the designer to run "design-harness: relayout text" in the desktop app (Plugins → Development). It lays every text out again with the font, so everyone who opens the file, in the browser and in Dev Mode too, sees the brand font. The designer imports it once: Plugins → Development → Import plugin from manifest → `node_modules/@boldare/design-harness/adapters/figma/relayout-text/manifest.json` in the system's folder. The path stays the same across updates.

## Pitfalls already met
- Opacity variables are 0-100 in Figma (55 = 0.55).
- A spread shadow (a focus ring, a halo) renders only on a frame that clips its content, and any clipping parent cuts it off: the focused frame clips, its parents do not.
- A frame with no fill casts no shadow: focus variants of fill-less components get `surface.page` as fill.
- Wrapping text needs `textAutoResize = 'HEIGHT'` after it has been appended and set to fill.
- `resize()` resets sizing modes, so call it before setting `layoutSizing*` or binding width and height.

## Check
Screenshot the component's page frame, or the screen's section, and look at every variant: each in its cell, the labels level with their rows and columns, nothing overlapping. Then check one screen or instance in every other theme. Fix what is clipped, cut off or unbound before reporting. Add the new ids to `figma/library.json`, and update the cover's status line: the date and the counts.

Then compare the library with the inventory tables: the label pages and the component pages with `components/README.md`, the sections of `Screens` with `screens/README.md`. The same groups, in the same order, and in each group the same names in the same order. A difference fails the gate, and is fixed in Figma, not in the table.

```js
const out = { components: [], screens: [] }; let g = null;
for (const p of figma.root.children) {
  const label = p.name.match(/^——— (.+) ———$/);
  if (label) out.components.push(g = { group: label[1], pages: [] });
  else if (p.name === 'Screens') g = null;
  else if (g) g.pages.push(p.name);
}
out.components = out.components.map(g => `${g.group}: ${g.pages.join(', ')}`);
const screens = figma.root.children.find(p => p.name === 'Screens');
if (screens) {
  await figma.setCurrentPageAsync(screens);
  const sections = n => n.children.filter(c => c.type === 'SECTION').sort((a, b) => a.y - b.y);
  out.screens = sections(screens).map(g => `${g.name}: ${sections(g).map(s => s.name).join(', ')}`);
}
return out;
```
