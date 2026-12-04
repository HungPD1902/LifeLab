import { readFile, writeFile } from 'node:fs/promises';

// Keep each game's index.html byte-for-byte identical to its published build;
// only the LifeLab entry (lifelab.html) adds the bridge script.
for (const game of ['gamedoan', 'escape']) {
  const root = new URL(`../public/games/${game}/`, import.meta.url);
  const html = await readFile(new URL('index.html', root), 'utf8');
  if (!html.includes('</body>')) throw new Error(`${game}/index.html has no </body>`);
  await writeFile(
    new URL('lifelab.html', root),
    html.replace('</body>', '<script src="lifelab-bridge.js"></script>\n</body>'),
  );
}
