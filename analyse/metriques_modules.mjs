// Couplage entre modules (substitut des métriques orientées objet, code sans classes métier).
// Usage : node analyse/metriques_modules.mjs <racine du dépôt>
// Ce = modules internes importés, Ca = modules internes qui importent, I = Ce / (Ca + Ce).
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";

const racine = resolve(process.argv[2] || ".");
const fichiers = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    if (["node_modules", "tests", "coverage", "dist", "generated", "uploads"].includes(e.name)) return [];
    const p = join(d, e.name);
    return e.isDirectory() ? fichiers(p) : /\.(js|jsx)$/.test(e.name) ? [p] : [];
  });

const tous = [join(racine, "backend"), join(racine, "frontend", "src")].flatMap(fichiers);
const resoudre = (de, spec) => {
  const base = resolve(dirname(de), spec);
  return [base, `${base}.js`, `${base}.jsx`, join(base, "index.js"), join(base, "index.jsx")].find(
    (p) => existsSync(p) && statSync(p).isFile(),
  );
};

const sorties = new Map(tous.map((f) => [f, new Set()]));
const entrees = new Map(tous.map((f) => [f, new Set()]));
let classes = 0;
for (const f of tous) {
  const code = readFileSync(f, "utf8");
  classes += (code.match(/^\s*(export\s+(default\s+)?)?class\s+\w+/gm) || []).length;
  for (const [, spec] of code.matchAll(/(?:from\s+|import\s*\(\s*|^\s*import\s+)["'](\.[^"']+)["']/gm)) {
    const cible = resoudre(f, spec);
    if (cible && sorties.has(cible)) {
      sorties.get(f).add(cible);
      entrees.get(cible).add(f);
    }
  }
}

console.log(`# classes=${classes} modules=${tous.length}`);
console.log("module,perimetre_A,ce,ca,instabilite");
for (const f of tous.sort()) {
  const nom = relative(racine, f).replaceAll("\\", "/");
  const ce = sorties.get(f).size;
  const ca = entrees.get(f).size;
  const a = /project|sprint|dashboard/i.test(nom) ? "oui" : "non";
  console.log(`${nom},${a},${ce},${ca},${ce + ca ? (ce / (ca + ce)).toFixed(2) : ""}`);
}
