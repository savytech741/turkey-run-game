// TURKEY RUN — Gobble or Get Gobbled. The entry program for
// turkey-run-game-01 (Node 22, standard library only). It hands the game
// in: it copies this repository's game/ (the playable game as plain static
// files: game/index.html and its ES modules, no library, no network
// request) and screenshots/ (four JPEG renders of the game's own code)
// beside this file to /output, and writes /output/dossier.json, the
// summary the judge reads, with the vendored make.fun library.
//
// Run it locally to check the entry before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Refuse to hand in an entry the gate would refuse on its face: no game,
// no index, or the wrong number of screenshots. Everything else the
// scorer checks from the dossier it rebuilds itself.
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('game/index.html is missing: nothing to hand in');
}
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir)) throw new Error('screenshots/ is missing');
const shots = readdirSync(shotDir).filter((name) => !name.startsWith('.'));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ holds ${shots.length} files; the gate wants 3 or 4`);
}
for (const name of shots) {
  const size = statSync(join(shotDir, name)).size;
  if (size > 262144) throw new Error(`screenshots/${name} is ${size} bytes, over the 256 KiB cap`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB
// of game files, in all, or a path under game/ over 1000 bytes: game/ counts
// beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// A one-line receipt for the run log: what was handed in and how big it is.
const gameFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) walk(p);
    else gameFiles.push(p);
  }
})(join(out, 'game'));
console.log(
  `turkey-run: handed in game/ (${gameFiles.length} files), `
  + `screenshots/ (${shots.length} shots), dossier.json (${dossier.length} bytes)`,
);
