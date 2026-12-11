import { SITE, NAV, WA, mapsUrl } from "../content/site.ts";
import { esc, ICON, imageEntry } from "./html.ts";
import { ldScript } from "./seo.ts";
import { gtmEnabled, gtmHead, gtmNoscript } from "./gtm.ts";

export interface Assets { css: string; js: string }

export interface PageMeta {
  path: string;
  title: string;          // <title> completo
  description: string;
  ogImage?: string;
  ogImageAlt?: string;
  jsonLd?: object[];
  preload?: string;       // <link rel=preload> extra (imagem LCP)
  noindex?: boolean;
  bodyClass?: string;
  wa?: string;            // link do WhatsApp padrão da página
  /** "lp": página de conversão isolada, sem menu, sem links para outras páginas e sem botão flutuante. */
  variant?: "site" | "lp";
  /** Âncora do CTA do cabeçalho na variante "lp" (omitida = sem botão). */
  lpCta?: { href: string; label: string };
  /** Regras de speculation rules próprias da página (substituem as padrão). */
  speculation?: string;
}

const FONTS = ["/fonts/cormorant-latin-wght-normal.woff2", "/fonts/cormorant-latin-wght-italic.woff2", "/fonts/jost-latin-wght-normal.woff2"];

function logo(cls = "") {
  const e = imageEntry("logo/logo-branco");
  const h = Math.round((e.h / e.w) * 220);
  return `<span class="logo ${cls}"><img class="logo__light" src="/img/logo/logo-branco-220.webp" srcset="/img/logo/logo-branco-220.webp 1x, /img/logo/logo-branco-440.webp 2x" width="220" height="${h}" alt="Caroline Mourão Dermatologia"><img class="logo__dark" src="/img/logo/logo-vinho-220.webp" srcset="/img/logo/logo-vinho-220.webp 1x, /img/logo/logo-vinho-440.webp 2x" width="220" height="${h}" alt="" aria-hidden="true"></span>`;
}

function header(path: string, wa: string) {
  const items = NAV.map(
    (n, i) => `<li style="--i:${i}"><a class="nav__link" href="${n.href}"${path === n.href ? ' aria-current="page"' : ""}>${n.label}</a></li>`,
  ).join("");
  return `<header class="site-header" data-header>
  <div class="wrap site-header__inner">
    <a class="brand" href="/" aria-label="${esc(SITE.brand)} , página inicial">${logo()}</a>
    <nav class="nav" id="site-nav" aria-label="Principal">
      <ul class="nav__list">${items}</ul>
      <a class="btn btn--wa nav__cta" href="${wa}" target="_blank" rel="noopener" data-cta="menu">${ICON.whatsapp}<span>Agendar pelo WhatsApp</span></a>
    </nav>
    <a class="btn btn--sm btn--ghost header-cta" href="${wa}" target="_blank" rel="noopener" data-cta="header" aria-label="Agendar pelo WhatsApp">${ICON.whatsapp}<span>Agendar</span></a>
    <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Abrir menu"><span></span><span></span></button>
  </div>
</header>`;
}

function footer(wa: string) {
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <a class="brand" href="/" aria-label="${esc(SITE.brand)} , página inicial">${logo("logo--footer")}</a>
      <p class="footer-quote">Tratamentos faciais e corporais personalizados, com foco na beleza natural e no envelhecimento saudável.</p>
      <a class="btn btn--wa" href="${wa}" target="_blank" rel="noopener" data-cta="footer">${ICON.whatsapp}<span>Agendar consulta</span></a>
    </div>
    <div class="footer-grid">
      <div>
        <p class="footer-title">Clínica</p>
        <address class="footer-list">
          <a href="${mapsUrl}" target="_blank" rel="noopener">${ICON.pin}<span>${esc(SITE.address.street)}<br>${SITE.address.district}, ${SITE.address.city}, ${SITE.address.region}</span></a>
          <span>${ICON.clock}<span>${SITE.hours.label}</span></span>
        </address>
      </div>
      <div>
        <p class="footer-title">Contato</p>
        <ul class="footer-list">
          <li><a href="${wa}" target="_blank" rel="noopener">${ICON.whatsapp}<span>WhatsApp ${SITE.phoneDisplay}</span></a></li>
          <li><a href="${SITE.instagram}" target="_blank" rel="noopener">${ICON.instagram}<span>${SITE.instagramHandle}</span></a></li>
        </ul>
      </div>
      <nav aria-label="Navegação do rodapé">
        <p class="footer-title">Navegue</p>
        <ul class="footer-list">
          <li><a href="/#especialidades">Especialidades</a></li>
          <li><a href="/preenchimento-de-gluteos/">Preenchimento de glúteos</a></li>
          <li><a href="/#dra-caroline">A Dra. Caroline</a></li>
          <li><a href="/#clinica">A clínica</a></li>
          <li><a href="/#contato">Contato</a></li>
        </ul>
      </nav>
      <div>
        <p class="footer-title">Responsável técnica</p>
        <p class="footer-small">${SITE.doctor.name}<br>${SITE.doctor.crm.map((c) => `${c.label} · ${c.rqe}`).join("<br>")}</p>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${year} ${SITE.clinic}. Todos os direitos reservados.</span>
      <span class="footer-credit">Desenvolvido por <a href="${SITE.credit.url}" target="_blank" rel="noopener">${SITE.credit.label}</a></span>
    </div>
  </div>
</footer>
<a class="wa-float" href="${wa}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp" data-cta="float">${ICON.whatsapp}<span class="wa-float__label">Fale conosco</span></a>`;
}

/** Cabeçalho da landing page: só a marca (sem link) e um CTA para o formulário. */
function lpHeader(cta?: PageMeta["lpCta"]) {
  return `<header class="site-header site-header--lp" data-header>
  <div class="wrap site-header__inner">
    <span class="brand">${logo()}</span>
    ${cta ? `<a class="btn btn--sm btn--ghost lp-header-cta" href="${cta.href}" data-cta="header">${cta.label}</a>` : ""}
  </div>
</header>`;
}

/** Rodapé da landing page: identificação médica (CFM), endereço em texto e crédito. */
function lpFooter() {
  const year = new Date().getFullYear();
  return `<footer class="site-footer site-footer--lp">
  <div class="wrap">
    <div class="lp-footer">
      <span class="brand">${logo("logo--footer")}</span>
      <p class="footer-small">Responsável técnica: ${SITE.doctor.name} · ${SITE.doctor.crm.map((c) => `${c.label} · ${c.rqe}`).join(" · ")}<br>${esc(SITE.address.full)} · ${SITE.hours.label}</p>
    </div>
    <div class="footer-bottom">
      <span>© ${year} ${SITE.clinic}. Todos os direitos reservados.</span>
      <span class="footer-credit">Desenvolvido por <a href="${SITE.credit.url}" target="_blank" rel="noopener">${SITE.credit.label}</a></span>
    </div>
  </div>
</footer>`;
}

const SPECULATION = `<script type="speculationrules">{"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/*.xml"}},{"not":{"href_matches":"/*.txt"}},{"not":{"selector_matches":"[target=_blank]"}}]},"eagerness":"moderate"}]}</script>`;

export function layout(meta: PageMeta, assets: Assets, main: string) {
  const url = SITE.url + meta.path;
  const og = SITE.url + (meta.ogImage ?? "/og-home.jpg");
  const wa = meta.wa ?? WA.home;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${meta.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">
<meta name="theme-color" content="#2b0a1b">
<meta name="color-scheme" content="light">
<meta name="author" content="${esc(SITE.doctor.name)}">
<meta name="format-detection" content="telephone=no">
<meta name="geo.region" content="BR-SP">
<meta name="geo.placename" content="São Paulo">
<link rel="alternate" hreflang="pt-BR" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">
${FONTS.map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join("\n")}
${meta.preload ?? ""}
<link rel="stylesheet" href="${assets.css}">
<link rel="modulepreload" href="${assets.js}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">
<link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(meta.ogImageAlt ?? meta.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${og}">
${meta.jsonLd?.length ? ldScript(meta.jsonLd) : ""}
${meta.speculation ?? SPECULATION}
${gtmHead()}
<script type="module" src="${assets.js}"></script>
</head>
<body${meta.bodyClass ? ` class="${meta.bodyClass}"` : ""}>
${gtmNoscript()}
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
${meta.variant === "lp" ? lpHeader(meta.lpCta) : header(meta.path, wa)}
<main id="conteudo">
${main}
</main>
${meta.variant === "lp" ? lpFooter() : footer(wa)}
${cookieBar()}
</body>
</html>`;
}

/** Aviso de cookies (modelo opt-out): só existe quando há GTM configurado. */
export function cookieBar() {
  if (!gtmEnabled) return "";
  return `<div class="cookie-bar" data-cookie-bar hidden role="region" aria-label="Aviso de cookies">
  <p>Usamos cookies para melhorar sua experiência e medir o desempenho do site.</p>
  <div class="cookie-bar__actions">
    <button class="cookie-bar__no" type="button" data-cookie-choice="denied">Não quero</button>
    <button class="btn btn--primary btn--sm" type="button" data-cookie-choice="granted">Entendi</button>
  </div>
</div>`;
}
