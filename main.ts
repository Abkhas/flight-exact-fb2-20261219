// LAST LANTERN AIRLIFT's hand-in program (Node 22, standard library only). It copies the static
// game and its screenshots to the output directory and writes dossier.json with the
// vendored make.fun library. The game itself is game/index.html and its ES modules: no
// build step, no network request, no library.
//
// Locally: MAKEFUN_OUTPUT_DIR stands in for /output.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: the dossier text at 160 KiB, at most four screenshots of 256 KiB,
// and game/ inside 993 entries and 48 MiB, each path under 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handOver(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
}

try {
  handOver();
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  // The grader keeps its output, so say here what it refused: the reason, then the cap.
  console.error(`main.ts: dossier.json was not written: ${error.message}`);
  console.error('main.ts: the game is game/index.html and its modules, the screenshots are screenshots/; check both against the caps above.');
  process.exitCode = 1;
}
