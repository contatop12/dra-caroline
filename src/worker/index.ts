/**
 * Worker na frente dos arquivos estáticos (dist/):
 * - 301 das URLs antigas do WordPress para as novas;
 * - POST /api/lead: recebe o formulário da landing page (e repassa a um webhook, se configurado);
 * - noindex no subdomínio *.workers.dev (o conteúdo canônico é carolinemourao.com.br);
 * - todo o resto é servido pelo binding ASSETS (com os cabeçalhos de dist/_headers).
 */
import { telefoneBrasileiro, temLink } from "./antispam";

interface Env {
  ASSETS: Fetcher;
  /** Opcional (secret): URL que recebe cada lead em JSON (n8n, Make, CRM...). Sem ele, o lead segue só pelo WhatsApp. */
  LEAD_WEBHOOK_URL?: string;
}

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

const LP_PATH = "/preenchimento-de-gluteos/";
const THANKS_PATH = "/preenchimento-de-gluteos/obrigado/";

/** Páginas servidas com barra final: a versão sem barra recebe 301 (o padrão do ASSETS seria 307). */
const PAGES = new Set([LP_PATH, THANKS_PATH]);

export function redirectFor(pathname: string): string | undefined {
  const p = pathname.toLowerCase();
  const withSlash = p.endsWith("/") || p.includes(".") ? p : p + "/";
  if (REDIRECTS[withSlash]) return REDIRECTS[withSlash];
  if (withSlash !== pathname && PAGES.has(withSlash)) return withSlash;
  if (p.startsWith("/wp-content/") || p.startsWith("/wp-includes/") || p.startsWith("/wp-json/")) return "/";
  return undefined;
}

/* --------------------------------- leads --------------------------------- */

const MULTI = ["objetivo", "procedimento"] as const;
const SINGLE = ["inicio", "ja_fez", "tempo", "gestante", "periodo", "mensagem"] as const;
const TRACKING = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"] as const;

const clean = (v: File | string | null, max = 120) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "";

const sameHost = (origin: string, host: string) => {
  try { return new URL(origin).host === host; } catch { return false; } // "null" e valores inválidos
};

const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

export async function handleLead(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST" } });

  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  if (origin && !sameHost(origin, url.host)) return json(403, { ok: false, error: "origin" });
  if (Number(request.headers.get("Content-Length") || 0) > 16_384) return json(413, { ok: false, error: "size" });

  const wantsJson = (request.headers.get("Accept") || "").includes("application/json");
  const done = () => (wantsJson ? json(200, { ok: true }) : Response.redirect(new URL(THANKS_PATH, url.origin).toString(), 303));

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json(400, { ok: false, error: "body" });
  }

  // honeypot: robôs preenchem o campo invisível; respondemos "ok" sem processar
  if (clean(form.get("empresa"))) return done();

  const nome = clean(form.get("nome"), 80);
  const whatsapp = clean(form.get("whatsapp"), 20).replace(/\D/g, "");
  if (nome.length < 2 || form.get("consentimento") !== "sim") return json(422, { ok: false, error: "fields" });
  // telefone brasileiro plausível (DDD existente, celular com 9, sem número repetido); aceita +55
  if (!telefoneBrasileiro(whatsapp)) {
    return json(422, { ok: false, error: "telefone", message: "Confira o WhatsApp: informe um número válido, com DDD." });
  }
  // link no que o visitante digita é spam: descarta em silêncio (como o honeypot), sem repassar ao webhook
  if (temLink(`${nome} | ${clean(form.get("mensagem"), 500)}`)) {
    console.warn("lead descartado: link no texto");
    return done();
  }

  const lead: Record<string, string | string[]> = {
    origem: "landing-page-preenchimento-de-gluteos",
    recebido_em: new Date().toISOString(),
    nome,
    whatsapp,
  };
  for (const k of MULTI) lead[k] = form.getAll(k).map((v) => clean(v)).filter(Boolean).slice(0, 8);
  for (const k of SINGLE) lead[k] = clean(form.get(k), k === "mensagem" ? 500 : 120);
  for (const k of TRACKING) { const v = clean(form.get(k), 200); if (v) lead[k] = v; }

  // log sem dados pessoais (nome e telefone ficam fora dos logs da Cloudflare)
  console.log(JSON.stringify({ evento: "lead", objetivo: lead.objetivo, inicio: lead.inicio, utm_source: lead.utm_source ?? null, webhook: Boolean(env.LEAD_WEBHOOK_URL) }));

  if (env.LEAD_WEBHOOK_URL) {
    ctx.waitUntil(
      fetch(env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) })
        .then((r) => { if (!r.ok) console.error(`webhook de lead respondeu ${r.status}`); })
        .catch((e) => console.error("falha no webhook de lead", String(e))),
    );
  }
  return done();
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/lead") return handleLead(request, env, ctx);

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
