/**
 * Worker na frente dos arquivos estáticos (dist/):
 * - 301 das URLs antigas do WordPress para as novas;
 * - noindex no subdomínio *.workers.dev (o conteúdo canônico é carolinemourao.com.br);
 * - todo o resto é servido pelo binding ASSETS (com os cabeçalhos de dist/_headers).
 */
interface Env { ASSETS: Fetcher }

const REDIRECTS: Record<string, string> = {
  "/home2-2/": "/",
  "/hello-world/": "/",
  "/category/uncategorized/": "/",
  "/wp-sitemap.xml": "/sitemap.xml",
  "/wp-sitemap-posts-page-1.xml": "/sitemap.xml",
  "/wp-sitemap-posts-post-1.xml": "/sitemap.xml",
  "/wp-sitemap-taxonomies-category-1.xml": "/sitemap.xml",
  "/feed/": "/",
  "/comments/feed/": "/",
  "/preenchimento-dos-gluteos/": "/preenchimento-de-gluteos/",
  "/preenchimento-gluteos/": "/preenchimento-de-gluteos/",
  "/preenchimento-de-bumbum/": "/preenchimento-de-gluteos/",
  "/gluteos/": "/preenchimento-de-gluteos/",
};

/** Páginas servidas com barra final: a versão sem barra recebe 301 (o padrão do ASSETS seria 307). */
const PAGES = new Set(["/preenchimento-de-gluteos/"]);

export function redirectFor(pathname: string): string | undefined {
  const p = pathname.toLowerCase();
  const withSlash = p.endsWith("/") || p.includes(".") ? p : p + "/";
  if (REDIRECTS[withSlash]) return REDIRECTS[withSlash];
  if (withSlash !== pathname && PAGES.has(withSlash)) return withSlash;
  if (p.startsWith("/wp-content/") || p.startsWith("/wp-includes/") || p.startsWith("/wp-json/")) return "/";
  return undefined;
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    const target = redirectFor(url.pathname);
    if (target) {
      const dest = new URL(target, url.origin);
      dest.search = url.search; // mantém UTMs/gclid de anúncios
      return Response.redirect(dest.toString(), 301);
    }

    const res = await env.ASSETS.fetch(request);
    if (url.hostname.endsWith(".workers.dev")) {
      const out = new Response(res.body, res);
      out.headers.set("X-Robots-Tag", "noindex, nofollow");
      return out;
    }
    return res;
  },
} satisfies ExportedHandler<Env>;
