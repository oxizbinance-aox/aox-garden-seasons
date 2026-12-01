// Sunpatch — A Four-Season Garden: entry program (Node 22, standard library only).
//
// What this program does: it hands the game in. It copies the game's own static
// files (game/) and the maker's screenshots (screenshots/) from beside this file
// into the output directory, then writes /output/dossier.json with the vendored
// make.fun library, exactly the summary the judge reads.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it from any working directory: every input path is resolved from this
// file's own location (import.meta.url), never from process.cwd().

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyGameIntoOutput(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    const bytes = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, 'dossier.json'), bytes);
    // A one-line receipt for the local run: the grader only reads the files.
    console.log(`sunpatch: wrote dossier.json (${bytes.length} bytes) to ${outputDir}`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

copyGameIntoOutput();
writeDossier();
