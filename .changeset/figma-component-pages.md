---
'@boldare/design-harness': patch
---

The Figma library gives every component its own page, after a label page for its group (`——— Actions ———`), in the order of the inventory. On the page the component is documented: a header from the spec, the variants laid out as a matrix with a label on every row and column (the states as columns, the other axes as rows, an outer axis beside a bracket), and a table of what each value changes (`State=focus`, + `shadow.focus` on the track), inside a border, with dividers between the parts in the same colour. Names that someone types or that code reads (axes, values, tokens, the spec path) are set in mono, in `_Docs/code`, the library's one style of its own, made from the tokens' mono family and kept out of the published library. A library still on one `Components` page moves to the new layout at its next Figma step, once the designer agrees; the component sets are moved, not rebuilt, so instances keep their links.
