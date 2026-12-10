/**
 * QA do dist/: 1 H1 por página, title/description/canonical, JSON-LD válido, links e mídias internas
 * existentes, crédito "Desenvolvido por P12 Digital" no rodapé e arquivos de SEO gerados.
 */
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const errors: string[] = [];
const exists = async (p: string) => stat(p).then(() => true, () => false);

async function resolveLocal(href: string) {
  const path = decodeURIComponent(href.split(/[?#]/)[0]);
  if (!path || path === "/") return exists(join(DIST, "index.html"));
  if (path.endsWith("/")) return exists(join(DIST, path, "index.html"));
  return (await exists(join(DIST, path))) || exists(join(DIST, path + ".html"));
}

const files = (await readdir(DIST, { recursive: true })).map(String).filter((f) => f.endsWith(".html"));
for (const f of files) {
  const html = await readFile(join(DIST, f), "utf8");
  const tag = (re: RegExp) => html.match(re)?.[1];
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) errors.push(`${f}: ${h1} <h1>`);
  if (!tag(/<title>([^<]+)<\/title>/)) errors.push(`${f}: sem <title>`);
  const desc = tag(/<meta name="description" content="([^"]+)"/);
  if (!desc) errors.push(`${f}: sem meta description`);
  else if (desc.length > 170) errors.push(`${f}: description com ${desc.length} caracteres`);
  if (!f.startsWith("404") && !tag(/<link rel="canonical" href="([^"]+)"/)) errors.push(`${f}: sem canonical`);
  if (!/Desenvolvido por <a href="https:\/\/p12digital\.com\.br\/"[^>]*>P12 Digital<\/a>/.test(html)) errors.push(`${f}: sem crédito P12 Digital`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { errors.push(`${f}: JSON-LD inválido`); }
  }
  const refs = new Set<string>();
  for (const m of html.matchAll(/(?:href|src|poster)="(\/[^"]*)"/g)) refs.add(m[1]);
  for (const m of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) m[1].split(",").forEach((s) => refs.add(s.trim().split(" ")[0]));
  for (const r of refs) {
    if (r.startsWith("//") || !r.startsWith("/")) continue;
    if (!(await resolveLocal(r))) errors.push(`${f}: link/mídia quebrado ${r}`);
  }
  const imgs = html.match(/<img\b[^>]*>/g) ?? [];
  for (const img of imgs) if (!/\balt="/.test(img)) errors.push(`${f}: <img> sem alt`);
  console.log(`✓ ${f} — ${refs.size} refs internas, ${imgs.length} imagens`);
}

for (const f of ["sitemap.xml", "robots.txt", "llms.txt", "llms-full.txt", "_headers", "site.webmanifest", "favicon.ico", "og-home.jpg", "og-preenchimento-de-gluteos.jpg"]) {
  if (!(await exists(join(DIST, f)))) errors.push(`faltando ${f}`);
}

if (errors.length) {
  console.error("\n✗ Problemas encontrados:\n" + errors.map((e) => "  - " + e).join("\n"));
  process.exit(1);
}
console.log("\n✓ dist/ OK");
