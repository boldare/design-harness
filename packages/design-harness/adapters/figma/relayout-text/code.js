// Lays out again, on this computer, every text of the file that Claude wrote through the Figma MCP.
// The MCP cannot load a font installed only on the designer's computer (a Figma plan without shared fonts),
// so it lays such text out with a fallback, and the file keeps that layout until a computer with the font
// opens the text again. This plugin does that for every text at once: it loads each text's fonts here and
// edits the text without changing it (one space in, one space out), which makes Figma lay it out and save it.
// Texts inside instances are left alone: an edit there would be an override, and they follow their main component.
// Run it from Plugins > Development in the Figma desktop app, after every session in which Claude added or changed text.

const insideInstance = (node) => {
  for (let parent = node.parent; parent && parent.type !== 'PAGE'; parent = parent.parent) {
    if (parent.type === 'INSTANCE') return true;
  }
  return false;
};

const key = (font) => `${font.family} ${font.style}`;

async function run() {
  await figma.loadAllPagesAsync();
  const texts = figma.root.findAllWithCriteria({ types: ['TEXT'] }).filter((text) => !insideInstance(text));

  const loaded = new Set();
  const missing = new Set();
  const load = async (font) => {
    if (loaded.has(key(font)) || missing.has(key(font))) return;
    try {
      await figma.loadFontAsync(font);
      loaded.add(key(font));
    } catch {
      missing.add(key(font));
    }
  };

  let done = 0;
  let skipped = 0;
  for (const text of texts) {
    const length = text.characters.length;
    if (length === 0) continue;
    const fonts = text.getRangeAllFontNames(0, length);
    for (const font of fonts) await load(font);
    if (fonts.some((font) => missing.has(key(font)))) {
      skipped += 1;
      continue;
    }
    text.insertCharacters(length, ' ', 'BEFORE');
    text.deleteCharacters(length, length + 1);
    done += 1;
  }

  const parts = [`Laid out ${done} text${done === 1 ? '' : 's'} again.`];
  if (missing.size > 0) {
    parts.push(`Skipped ${skipped}: this computer does not have ${[...missing].join(', ')}.`);
  }
  figma.closePlugin(parts.join(' '));
}

run().catch((error) => figma.closePlugin(`design-harness: relayout text failed: ${error.message}`));
