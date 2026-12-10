/**
 * Nitro rewrites @electric-sql/pglite into `_libs/electric-sql__pglite.mjs`,
 * but the runtime still loads `./pglite.data`, `./pglite.wasm` and
 * `./initdb.wasm` next to that file via `new URL(..., import.meta.url)`.
 * Copy them beside every bundled copy so `vite preview` and a Vercel
 * function without DATABASE_URL can open the embedded Postgres.
 */
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "node_modules/@electric-sql/pglite/dist");
const files = ["pglite.data", "pglite.wasm", "initdb.wasm"];
const outRoot = join(root, ".vercel/output/functions");

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, acc);
    else if (name.includes("electric-sql__pglite") && name.endsWith(".mjs")) acc.push(path);
  }
  return acc;
}

const bundles = walk(outRoot);
if (bundles.length === 0) {
  console.warn("[pglite] no bundled module under .vercel/output — skip");
  process.exit(0);
}
for (const bundle of bundles) {
  const destDir = dirname(bundle);
  for (const file of files) {
    copyFileSync(join(srcDir, file), join(destDir, file));
  }
  console.log(`[pglite] assets copied next to ${bundle}`);
}
