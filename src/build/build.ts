/**
 * Gerador estático: renderiza as páginas em dist/, empacota CSS/TS com hash, copia as fontes
 * (woff2 self-hosted) e gera sitemap.xml, robots.txt, llms.txt, llms-full.txt, manifest e _headers.
 */
import { build as esbuild } from "esbuild";
import { cp, mkdir, rm, writeFile, copyFile } from "node:fs/promises";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "../content/site.ts";
import { LP } from "../content/gluteos.ts";
import { layout, type Assets } from "./layout.ts";
import * as P from "./pages.ts";
import { sitemapXml, robotsTxt, llmsTxt, llmsFullTxt, type SitemapEntry } from "./seo.ts";
import { imageUrl } from "./html.ts";
import { gtmCsp } from "./gtm.ts";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const DIST = join(ROOT, "dist");
const TODAY = new Date().toISOString().slice(0, 10);

async function bundle(): Promise<Assets> {
  const result = await esbuild({
    entryPoints: { main: join(ROOT, "src/client/main.ts"), styles: join(ROOT, "src/styles/main.css") },
    outdir: join(DIST, "assets"),
    entryNames: "[name]-[hash]",
    bundle: true,
    minify: true,
    format: "esm",
    target: ["es2020", "safari15"],
    external: ["/fonts/*", "/img/*"],
    metafile: true,
    legalComments: "none",
    logLevel: "warning",
  });
  const outs = Object.keys(result.metafile.outputs).map((o) => "/assets/" + basename(o));
  const js = outs.find((o) => o.endsWith(".js"));
  const css = outs.find((o) => o.endsWith(".css"));
  if (!js || !css) throw new Error("Falha ao gerar assets");
  return { js, css };
}

async function fonts() {
  const out = join(DIST, "fonts");
  await mkdir(out, { recursive: true });
  const files: [string, string][] = [
    ["@fontsource-variable/cormorant/files/cormorant-latin-wght-normal.woff2", "cormorant-latin-wght-normal.woff2"],
    ["@fontsource-variable/cormorant/files/cormorant-latin-wght-italic.woff2", "cormorant-latin-wght-italic.woff2"],
    ["@fontsource-variable/jost/files/jost-latin-wght-normal.woff2", "jost-latin-wght-normal.woff2"],
  ];
  for (const [from, to] of files) await copyFile(join(ROOT, "node_modules", from), join(out, to));
}

/** Minificação conservadora: remove indentação e linhas vazias. */
const minifyHtml = (html: string) =>
  html.split("\n").map((l) => l.trim()).filter(Boolean).join("\n").replace(/>\n</g, "><");

async function writePage(path: string, html: string) {
  const file = path.endsWith(".html") ? join(DIST, path) : join(DIST, path, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, minifyHtml(html));
}

const headers = () => {
  const csp = gtmCsp();
  return `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: default-src 'self'; script-src 'self' 'inline-speculation-rules'${csp.script} https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:${csp.img}; media-src 'self'; font-src 'self'; frame-src https://www.google.com https://maps.google.com${csp.frame}; connect-src 'self' https://cloudflareinsights.com${csp.connect}; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; object-src 'none'; upgrade-insecure-requests

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: *

/img/*
  Cache-Control: public, max-age=2592000, stale-while-revalidate=604800

/media/*
  Cache-Control: public, max-age=2592000, stale-while-revalidate=604800

/*.xml
  Cache-Control: public, max-age=3600

/*.txt
  Cache-Control: public, max-age=3600
  Content-Type: text/plain; charset=utf-8

/
  Link: </preenchimento-de-gluteos/>; rel=prefetch

${LP.thanks}
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-store
`;
};

const MANIFEST = {
  name: SITE.name,
  short_name: "Dra. Caroline",
  description: SITE.description,
  lang: "pt-BR",
  start_url: "/",
  display: "standalone",
  background_color: "#f7f1ea",
  theme_color: "#571038",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};

async function main() {
  const t0 = performance.now();
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  await cp(join(ROOT, "public"), DIST, { recursive: true });
  await fonts();
  const assets = await bundle();

  const pages: { page: P.Page; priority: number; images?: SitemapEntry["images"] }[] = [
    {
      page: P.home(),
      priority: 1,
      images: [
        { loc: "/og-home.jpg", title: "Dra. Caroline Mourão, dermatologista em São Paulo" },
        { loc: imageUrl("dra/dra-caroline-mourao-retrato", "webp", 800), title: "Dra. Caroline Mourão, médica dermatologista" },
      ],
    },
    {
      page: P.gluteos(),
      priority: 0.9,
      images: [
        { loc: "/og-preenchimento-de-gluteos.jpg", title: "Preenchimento de glúteos em São Paulo" },
        { loc: imageUrl("3d/colageno-helice", "webp", 1200), title: "Tripla hélice de colágeno: como age o bioestimulador" },
      ],
    },
    { page: P.obrigado(), priority: 0 },
    { page: P.notFound(), priority: 0 },
  ];

  const sitemap: SitemapEntry[] = [];
  for (const { page, priority, images } of pages) {
    await writePage(page.meta.path, layout(page.meta, assets, page.main));
    if (!page.meta.noindex) sitemap.push({ path: page.meta.path, lastmod: page.meta.path === LP.path ? LP.updated : TODAY, priority, images });
  }

  await writeFile(join(DIST, "sitemap.xml"), sitemapXml(sitemap));
  await writeFile(join(DIST, "robots.txt"), robotsTxt());
  await writeFile(join(DIST, "llms.txt"), llmsTxt());
  await writeFile(join(DIST, "llms-full.txt"), llmsFullTxt());
  await writeFile(join(DIST, "site.webmanifest"), JSON.stringify(MANIFEST, null, 2));
  await writeFile(join(DIST, "_headers"), headers());
  await mkdir(join(DIST, ".well-known"), { recursive: true });
  await writeFile(
    join(DIST, ".well-known", "security.txt"),
    `Contact: https://wa.me/${SITE.whatsapp}\nPreferred-Languages: pt-BR\nCanonical: ${SITE.url}/.well-known/security.txt\nExpires: ${new Date(Date.now() + 365 * 864e5).toISOString()}\n`,
  );

  console.log(`✓ ${pages.length} páginas · ${sitemap.length} URLs no sitemap · ${assets.css} · ${assets.js} · ${Math.round(performance.now() - t0)} ms`);
}

main().catch((e) => { console.error(e); process.exit(1); });
