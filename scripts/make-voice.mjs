// Records game 1's narration: the advice of every hazard popup (HAZARD_POPUP in game.js), word
// for word, into assets/audio/voice/<id>.mp3 with Google Translate's Vietnamese voice.
// Run it again after changing a sentence, then raise ?v= on the clips in lessons.js:
//   node scripts/make-voice.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const game = new URL('../public/games/gamedoan/', import.meta.url);
const source = await readFile(new URL('game.js', game), 'utf8');
const table = source.match(/const HAZARD_POPUP=\{([\s\S]*?)\n\};/)?.[1] ?? '';
const lines = [...table.matchAll(/^\s*'?([\w-]+)'?:\['[^']*','([^']*)'\]/gm)];
if (!lines.length) throw new Error('HAZARD_POPUP not found in game.js');

const folder = new URL('assets/audio/voice/', game);
await mkdir(folder, { recursive: true });
for (const [, id, text] of lines) {
  const query = new URLSearchParams({ ie: 'UTF-8', client: 'tw-ob', tl: 'vi', q: text });
  const response = await fetch(`https://translate.google.com/translate_tts?${query}`);
  const type = response.headers.get('content-type') ?? '';
  if (!response.ok || !type.startsWith('audio/'))
    throw new Error(`${id}: ${response.status} ${type}`);
  const audio = new Uint8Array(await response.arrayBuffer());
  await writeFile(new URL(`${id}.mp3`, folder), audio);
  console.log(`${id}.mp3  ${audio.length} bytes  ${text}`);
}
