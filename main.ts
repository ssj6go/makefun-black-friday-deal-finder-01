// Deal Lantern — Black Friday deal finder, hand-in program (Node 22, stdlib only).
//
// The entry is the static site in this directory's app/ folder: plain files a
// browser opens at app/index.html (ES modules plus CSS, no build step), with
// the deals in its own data file, so it shows everything with no network at
// all; every deal links out to its store. This program hands the entry in: it
// copies app/ and screenshots/ from beside this file into the output folder
// and writes output/dossier.json, the summary the judge reads (the screenshots,
// the first load's files and bytes, and the source), using the vendored
// make.fun library. Leave vendor/makefun-frontend.ts untouched: the scorer
// requires dossier.json to be byte for byte what its own copy writes.
//
// Run it outside the grader's container with MAKEFUN_OUTPUT_DIR standing in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(destination, { recursive: true });
cpSync(join(root, "app"), join(destination, "app"), { recursive: true });
mkdirSync(join(destination, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(destination, "screenshots"), { recursive: true });
}

// Caps taken from the scorer's reference/gate.json. text_max_bytes only trims
// how much source text the dossier carries; the other limits mirror what the
// scorer itself refuses — over 4 screenshots, any screenshot over 256 KiB,
// over 993 files and directories inside app/, or app/ over 16 MiB — because
// app/ shares /output's own 1000-entry cap with screenshots/ and dossier.json.
writeFileSync(
  join(destination, "dossier.json"),
  buildDossier(destination, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
