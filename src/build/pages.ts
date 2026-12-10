import { SITE, WA, waLink, mapsUrl, mapsEmbed } from "../content/site.ts";
import { CATEGORIAS, QUEIXAS, SOBRE_TEXTO, FRASE, type Procedimento } from "../content/home.ts";
import {
  LP, RESUMO, FATOS, BENEFICIOS, DORES, AREAS, TECNICAS, INDICADO, CONTRAINDICADO, ETAPAS,
  LINHA_DO_TEMPO, COMPARATIVO, DIFERENCIAIS, FAQ,
} from "../content/gluteos.ts";
import { esc, picture, preloadImage, words, ICON, QUEIXA_ICON } from "./html.ts";
import type { PageMeta } from "./layout.ts";
import * as LD from "./seo.ts";

export interface Page { meta: PageMeta; main: string }

const crmLine = SITE.doctor.crm.map((c) => `<span>${c.label} · ${c.rqe}</span>`).join("");

/* ------------------------------ blocos comuns ------------------------------ */

function sectionHead(eyebrow: string, title: string, lead?: string, cls = "") {
  return `<header class="section-head ${cls}" data-reveal>
    <p class="eyebrow">${eyebrow}</p>
    <h2 class="section-title">${title}</h2>
    ${lead ? `<p class="section-lead">${lead}</p>` : ""}
  </header>`;
}

function faqList(faq: { q: string; a: string }[]) {
  return `<div class="faq" data-faq>${faq
    .map(
      (f, i) => `<details class="faq__item" data-reveal style="--i:${i % 4}"${i === 0 ? " open" : ""}>
      <summary><h3>${esc(f.q)}</h3><span class="faq__icon" aria-hidden="true">${ICON.plus}</span></summary>
      <div class="faq__body"><p>${esc(f.a)}</p></div>
    </details>`,
    )
    .join("")}</div>`;
}

function contactBlock(wa: string, title: string, lead: string) {
  return `<section class="section contact" id="contato" aria-labelledby="contato-title">
  <div class="wrap contact__grid">
    <div class="contact__info" data-reveal>
      <p class="eyebrow">Contato</p>
      <h2 class="section-title" id="contato-title">${title}</h2>
      <p class="section-lead">${lead}</p>
      <ul class="contact__list">
        <li><span class="contact__icon">${ICON.whatsapp}</span><span><strong>WhatsApp</strong><a href="${wa}" target="_blank" rel="noopener" data-cta="contato">${SITE.phoneDisplay}</a></span></li>
        <li><span class="contact__icon">${ICON.pin}</span><span><strong>Endereço</strong><a href="${mapsUrl}" target="_blank" rel="noopener">${esc(SITE.address.street)} — ${SITE.address.district}, ${SITE.address.city}</a></span></li>
        <li><span class="contact__icon">${ICON.clock}</span><span><strong>Horário</strong>${SITE.hours.label}</span></li>
        <li><span class="contact__icon">${ICON.instagram}</span><span><strong>Instagram</strong><a href="${SITE.instagram}" target="_blank" rel="noopener">${SITE.instagramHandle}</a></span></li>
      </ul>
      <a class="btn btn--wa btn--lg" href="${wa}" target="_blank" rel="noopener" data-cta="contato-btn" data-magnetic>${ICON.whatsapp}<span>Agendar pelo WhatsApp</span></a>
    </div>
    <div class="map" data-map data-src="${esc(mapsEmbed)}" data-reveal="clip">
      <div class="map__placeholder">
        <span class="map__pin">${ICON.pin}</span>
        <p><strong>${SITE.clinic}</strong><br>${esc(SITE.address.full)}</p>
        <button class="btn btn--light btn--sm" type="button" data-map-load>Carregar mapa</button>
        <a class="link-arrow" href="${mapsUrl}" target="_blank" rel="noopener">Abrir no Google Maps ${ICON.arrow}</a>
      </div>
    </div>
  </div>
</section>`;
}

/* ================================= HOME ================================= */

function procCard(p: Procedimento, i: number) {
  const href = p.href ?? waLink(`Olá! Vim do site e gostaria de saber mais sobre ${p.title}.`);
  const ext = p.href ? "" : ' target="_blank" rel="noopener"';
  return `<article class="proc${p.href ? " proc--featured" : ""}" data-reveal style="--i:${i}" data-tilt>
    <a class="proc__link" href="${href}"${ext} data-cta="proc-${p.slug}">
      <div class="proc__media">${picture(p.image, { alt: `${p.title} — Dra. Caroline Mourão, dermatologista em São Paulo`, sizes: "(min-width: 1100px) 300px, (min-width: 700px) 40vw, 80vw", max: 800 })}</div>
      <div class="proc__body">
        <h4 class="proc__title">${p.title}</h4>
        <p class="proc__text">${p.summary}</p>
        <span class="proc__more">${p.href ? "Conheça o tratamento" : "Quero saber mais"} ${ICON.arrow}</span>
      </div>
      ${p.href ? '<span class="proc__badge">Página exclusiva</span>' : ""}
    </a>
  </article>`;
}

export function home(): Page {
  const title = `${SITE.brand} | Dermatologista em São Paulo — Cerqueira César`;
  const description =
    "Dermatologista em São Paulo (Cerqueira César): Dra. Caroline Mourão. Preenchimentos, bioestimuladores, toxina, fios de PDO, laser e tecnologias. Agende já.";

  const main = `
<section class="hero hero--home" data-theme="dark" aria-labelledby="hero-title">
  <div class="hero__media" data-parallax="0.18" aria-hidden="true">${picture("dra/banner-dra-caroline", { alt: "", sizes: "100vw", eager: true, className: "hero__img", art: { key: "dra/banner-dra-caroline-mobile", media: "(max-width: 760px)", sizes: "100vw" } })}</div>
  <div class="hero__veil" aria-hidden="true"></div>
  <div class="wrap hero__inner">
    <div class="hero__content">
      <h1 class="hero__title" id="hero-title"><span class="hero__kicker">${SITE.brand} · Dermatologista em São Paulo</span><span class="display">${words("Minha maior especialidade é <em>cuidar bem de você.</em>")}</span></h1>
      <p class="hero__lead" data-reveal style="--i:3">Tratamentos faciais e corporais personalizados com tecnologias de última geração, em uma clínica médica dedicada à beleza natural e ao envelhecimento saudável.</p>
      <div class="hero__actions" data-reveal style="--i:4">
        <a class="btn btn--wa btn--lg" href="${WA.home}" target="_blank" rel="noopener" data-cta="hero" data-magnetic>${ICON.whatsapp}<span>Quero mais informações</span></a>
        <a class="btn btn--ghost-light btn--lg" href="#especialidades">Ver especialidades</a>
      </div>
      <p class="hero__crm" data-reveal style="--i:5">${crmLine}</p>
      <a class="hero__chip" href="/preenchimento-de-gluteos/" data-reveal style="--i:6"><span class="hero__chip-tag">Novo</span>Preenchimento de glúteos sem cirurgia ${ICON.arrow}</a>
    </div>
  </div>
  <a class="scroll-cue" href="#especialidades" aria-label="Rolar para as especialidades"><span></span></a>
</section>

<section class="section specialties" id="especialidades" aria-labelledby="esp-title">
  <div class="wrap">
    <header class="section-head section-head--center" data-reveal>
      <p class="eyebrow">Especialidades</p>
      <h2 class="section-title" id="esp-title">Conheça minhas <em>especialidades</em></h2>
      <p class="section-lead">A clínica oferece a excelência em Dermatologia com cuidados e tratamentos avançados e individualizados, focados na beleza natural e no envelhecimento saudável.</p>
    </header>
    <nav class="cat-nav" aria-label="Categorias" data-reveal>
      ${CATEGORIAS.map((c) => `<a href="#${c.id}">${c.title}</a>`).join("")}
    </nav>
    ${CATEGORIAS.map(
      (c) => `<div class="cat" id="${c.id}">
      <div class="cat__aside" data-reveal>
        <p class="cat__num">${c.eyebrow}</p>
        <h3 class="cat__title">${c.title}</h3>
        <p class="cat__intro">${c.intro}</p>
        <a class="link-arrow" href="${waLink(`Olá! Vim do site e gostaria de saber mais sobre ${c.title.toLowerCase()}.`)}" target="_blank" rel="noopener" data-cta="cat-${c.id}">Quero mais informações ${ICON.arrow}</a>
      </div>
      <div class="cat__grid cat__grid--${c.items.length}">${c.items.map(procCard).join("")}</div>
    </div>`,
    ).join("")}
  </div>
</section>

<section class="section concerns" data-theme="dark" aria-labelledby="concerns-title">
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap concerns__grid">
    <div class="concerns__text" data-reveal>
      <p class="eyebrow eyebrow--light">Cuidado personalizado</p>
      <h2 class="section-title" id="concerns-title">O que deseja <em>melhorar?</em></h2>
      ${SOBRE_TEXTO.map((p) => `<p>${p}</p>`).join("")}
    </div>
    <ul class="concerns__list">
      ${QUEIXAS.map(
        (q, i) => `<li data-reveal style="--i:${i}"><a class="concern" href="${q.key === "gluteos" ? "/preenchimento-de-gluteos/" : waLink(`Olá! Vim do site e gostaria de tratar: ${q.label.toLowerCase()}.`)}"${q.key === "gluteos" ? "" : ' target="_blank" rel="noopener"'} data-cta="queixa-${q.key}"><span class="concern__icon">${QUEIXA_ICON[q.icon]}</span><span class="concern__label">${q.label}</span>${ICON.arrow}</a></li>`,
      ).join("")}
    </ul>
  </div>
</section>

<section class="section about" id="dra-caroline" aria-labelledby="about-title">
  <div class="wrap about__grid">
    <div class="about__media" data-reveal="clip">
      <div class="arch arch--frame" data-parallax="-0.06">${picture("dra/dra-caroline-mourao-retrato", { alt: "Dra. Caroline Mourão, médica dermatologista em São Paulo", sizes: "(min-width: 900px) 440px, 86vw", max: 1080 })}</div>
      <div class="about__badge" data-parallax="0.08"><span>${ICON.award}</span><p>Título de especialista<br><strong>SBD</strong></p></div>
    </div>
    <div class="about__text">
      <header data-reveal>
        <p class="eyebrow">${SITE.clinic}</p>
        <h2 class="section-title" id="about-title">Conheça a <em>Dra. Caroline Mourão</em></h2>
        <p class="about__crm">${crmLine}</p>
      </header>
      <p data-reveal>Dermatologista dedicada a tratamentos individualizados, que unem ciência, tecnologia e um olhar cuidadoso para a beleza natural — em cada fase da vida.</p>
      <ul class="cred-list">
        ${SITE.doctor.credentials.map((c, i) => `<li data-reveal style="--i:${i}"><span>${[ICON.award, ICON.spark, ICON.heart][i]}</span>${c}</li>`).join("")}
      </ul>
      <p class="signature" data-reveal>Caroline Mourão</p>
      <a class="btn btn--primary" href="${WA.home}" target="_blank" rel="noopener" data-cta="sobre" data-magnetic data-reveal>${ICON.whatsapp}<span>Agendar uma consulta</span></a>
    </div>
  </div>
</section>

<section class="section clinic" id="clinica" data-theme="dark" aria-labelledby="clinic-title">
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap clinic__grid">
    <div class="clinic__text" data-reveal>
      <p class="eyebrow eyebrow--light">A clínica</p>
      <h2 class="section-title" id="clinic-title">Seja bem-vindo à sua <em>Clínica Médica de Estética Avançada</em></h2>
      <p>Estrutura completa, ambiente sofisticado e localização privilegiada em Cerqueira César, São Paulo.</p>
      <p>Atendimento personalizado e exclusivo — do acolhimento à tecnologia de cada consultório.</p>
      <a class="btn btn--light" href="${WA.home}" target="_blank" rel="noopener" data-cta="clinica" data-magnetic>${ICON.whatsapp}<span>Entrar em contato</span></a>
    </div>
    <div class="clinic__media">
      <figure class="clinic__video" data-video data-reveal="clip">
        <video muted loop playsinline preload="none" width="540" height="960" poster="/img/clinica/clinica-poster-540.webp" aria-label="Tour pela Clínica Médica Caroline Mourão: recepção, consultórios e tecnologias">
          <source src="/media/clinica-540.webm" type="video/webm">
          <source src="/media/clinica-540.mp4" type="video/mp4">
        </video>
        <button class="video-toggle" type="button" aria-label="Pausar vídeo" data-video-toggle>${ICON.pause}${ICON.play}</button>
      </figure>
      <div class="clinic__still clinic__still--a" data-parallax="0.1">${picture("clinica/clinica-consultorio", { alt: "Consultório da clínica com maca e equipamentos", sizes: "220px", max: 540 })}</div>
      <div class="clinic__still clinic__still--b" data-parallax="-0.08">${picture("clinica/clinica-tecnologia", { alt: "Equipamento de tecnologia estética da clínica", sizes: "200px", max: 540 })}</div>
    </div>
  </div>
</section>

<section class="section quote" aria-label="Frase da Dra. Caroline Mourão">
  <div class="wrap quote__grid">
    <div class="quote__photo" data-reveal="clip">${picture("dra/frase-dra-caroline", { alt: "Dra. Caroline Mourão sorrindo", sizes: "(min-width: 900px) 320px, 60vw" })}</div>
    <figure class="quote__body" data-reveal>
      <span class="monogram" aria-hidden="true">CM</span>
      <blockquote><p>${FRASE.replace("não é vaidade", "<strong>não é vaidade</strong>").replace("todos os detalhes", "<strong>todos os detalhes</strong>")}</p></blockquote>
      <figcaption>— ${SITE.doctor.name}</figcaption>
    </figure>
  </div>
</section>

<section class="section cta-band" data-theme="dark" aria-labelledby="cta-title">
  <div class="cta-band__art" data-parallax="0.12" aria-hidden="true">${picture("3d/colageno-horizontal", { alt: "", sizes: "(min-width: 900px) 60vw, 120vw", max: 1800 })}</div>
  <div class="wrap cta-band__inner" data-reveal>
    <p class="eyebrow eyebrow--light">Agende sua consulta</p>
    <h2 class="section-title" id="cta-title">Renove a sua autoestima. <em>Invista em você.</em></h2>
    <p>Cada tratamento começa com uma consulta individual: escuta, avaliação da pele e um plano feito para os seus objetivos.</p>
    <div class="cta-band__actions">
      <a class="btn btn--wa btn--lg" href="${WA.home}" target="_blank" rel="noopener" data-cta="cta-band" data-magnetic>${ICON.whatsapp}<span>Agende sua consulta</span></a>
      <a class="btn btn--ghost-light btn--lg" href="${SITE.instagram}" target="_blank" rel="noopener">${ICON.instagram}<span>Acompanhe no Instagram</span></a>
    </div>
  </div>
</section>

${contactBlock(WA.home, "Vamos <em>conversar?</em>", "Agende sua consulta pelo WhatsApp. Atendimento de segunda a sexta, das 9h às 20h, em Cerqueira César, São Paulo.")}
`;

  return {
    meta: {
      path: "/",
      title,
      description,
      ogImage: "/og-home.jpg",
      ogImageAlt: "Dra. Caroline Mourão — Dermatologista em São Paulo",
      preload: preloadImage("dra/banner-dra-caroline-mobile", "100vw", undefined, "(max-width: 760px)") + preloadImage("dra/banner-dra-caroline", "100vw", undefined, "(min-width: 761px)"),
      bodyClass: "page-home",
      wa: WA.home,
      jsonLd: [LD.clinic(), LD.doctor(), LD.website(), LD.webPage("/", title, description, ["WebPage", "MedicalWebPage"], { primaryImageOfPage: SITE.url + "/og-home.jpg" })],
    },
    main,
  };
}

/* ========================= LANDING — GLÚTEOS ========================= */

/** Silhueta em linha (vista de costas) + hotspots do mapa de áreas. */
function areaMapSvg() {
  const dots = AREAS.map(
    (a, i) => `<g class="hotspot" style="--i:${i}"><circle class="hotspot__pulse" cx="${a.x}" cy="${a.y}" r="12"/><circle class="hotspot__dot" cx="${a.x}" cy="${a.y}" r="6"/></g>`,
  ).join("");
  return `<svg class="silhouette" viewBox="0 0 300 380" role="img" aria-labelledby="sil-title">
    <title id="sil-title">Ilustração em linha da região dos glúteos, com as áreas tratadas destacadas</title>
    <g class="silhouette__lines" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path class="draw" pathLength="1" d="M98 20 C 92 64, 66 104, 64 150 C 63 166, 70 172, 68 184 C 63 204, 57 230, 65 262 C 71 292, 77 324, 82 366"/>
      <path class="draw" pathLength="1" d="M202 20 C 208 64, 234 104, 236 150 C 237 166, 230 172, 232 184 C 237 204, 243 230, 235 262 C 229 292, 223 324, 218 366"/>
      <path class="draw draw--soft" pathLength="1" d="M86 268 C 106 287, 134 289, 148 274"/>
      <path class="draw draw--soft" pathLength="1" d="M214 268 C 194 287, 166 289, 152 274"/>
      <path class="draw draw--soft" pathLength="1" d="M150 168 C 150 206, 150 240, 150 272"/>
      <path class="draw draw--soft" pathLength="1" d="M148 276 C 146 306, 145 336, 144 366"/>
      <path class="draw draw--soft" pathLength="1" d="M152 276 C 154 306, 155 336, 156 366"/>
      <path class="draw draw--faint" pathLength="1" d="M150 22 L150 112"/>
      <path class="draw draw--faint" pathLength="1" d="M121 124 q5 4 10 0"/>
      <path class="draw draw--faint" pathLength="1" d="M169 124 q5 4 10 0"/>
    </g>
    ${dots}
  </svg>`;
}

export function gluteos(): Page {
  const wa = WA.gluteos;
  const ctaBtn = (where: string, label = "Agendar minha avaliação", cls = "btn--wa btn--lg") =>
    `<a class="btn ${cls}" href="${wa}" target="_blank" rel="noopener" data-cta="lp-${where}" data-magnetic>${ICON.whatsapp}<span>${label}</span></a>`;

  const main = `
<section class="lp-hero" data-theme="dark" aria-labelledby="lp-title">
  <div class="grain" aria-hidden="true"></div>
  <div class="lp-hero__glow" data-glow aria-hidden="true"></div>
  <div class="wrap lp-hero__grid">
    <div class="lp-hero__content">
      <nav class="breadcrumb" aria-label="Você está em" data-reveal><a href="/">Início</a><span aria-hidden="true">/</span><span aria-current="page">Preenchimento de glúteos</span></nav>
      <h1 class="lp-hero__title" id="lp-title"><span class="hero__kicker">Preenchimento de Glúteos em São Paulo</span><span class="display">${words("Contorno, firmeza e projeção <em>sem cirurgia.</em>")}</span></h1>
      <p class="lp-hero__lead" data-reveal style="--i:3">Bioestimulador de colágeno e ácido hialurônico aplicados por dermatologista, em consultório e com anestesia local — para um bumbum mais firme, com curvas naturais e proporcionais ao seu corpo.</p>
      <div class="hero__actions" data-reveal style="--i:4">
        ${ctaBtn("hero")}
        <a class="btn btn--ghost-light btn--lg" href="#como-funciona">Como funciona ${ICON.arrowDown}</a>
      </div>
      <ul class="trust" data-reveal style="--i:5">
        <li>${ICON.award}<span>Dermatologista com título SBD</span></li>
        <li>${ICON.shield}<span>Substâncias reabsorvíveis</span></li>
        <li>${ICON.spark}<span>Sem cortes · anestesia local</span></li>
      </ul>
    </div>
    <div class="lp-hero__visual" aria-hidden="false">
      <div class="lp-hero__arch" data-reveal="clip">${picture("cards/gluteos", { alt: "Região dos glúteos de uma mulher, ilustrando o contorno tratado no preenchimento de glúteos", sizes: "(min-width: 1000px) 420px, 78vw", eager: true })}</div>
      <div class="lp-hero__helix" data-parallax="-0.22" data-float>${picture("3d/colageno-helice", { alt: "Ilustração 3D de uma tripla hélice de colágeno com microesferas, representando o bioestimulador", sizes: "(min-width: 1000px) 360px, 60vw", max: 800, eager: true })}</div>
      <div class="lp-hero__tag" data-parallax="0.12"><strong>18–24 meses</strong><span>de efeito médio do bioestimulador</span></div>
      <span class="pearl pearl--1" data-parallax="-0.3" aria-hidden="true"></span>
      <span class="pearl pearl--2" data-parallax="0.25" aria-hidden="true"></span>
      <span class="pearl pearl--3" data-parallax="-0.15" aria-hidden="true"></span>
    </div>
  </div>
</section>

<div class="marquee" aria-label="Benefícios do preenchimento de glúteos">
  <div class="marquee__track">${[0, 1].map((k) => `<ul class="marquee__group"${k ? ' aria-hidden="true"' : ""}>${BENEFICIOS.map((b) => `<li>${b}</li>`).join("")}</ul>`).join("")}</div>
</div>

<section class="section summary" aria-labelledby="resumo-title">
  <div class="wrap summary__grid">
    <div class="summary__capsule" data-reveal>
      <p class="eyebrow">Em resumo</p>
      <h2 class="section-title" id="resumo-title">O que é o <em>preenchimento de glúteos?</em></h2>
      <p class="capsule">${RESUMO}</p>
      <p class="summary__meta">Responsável técnica: ${SITE.doctor.name} — ${SITE.doctor.crm[0].label} · ${SITE.doctor.crm[0].rqe}</p>
    </div>
    <dl class="facts">
      ${FATOS.map((f, i) => `<div class="fact" data-reveal style="--i:${i}"><dt>${f.label}</dt><dd><strong>${f.value}</strong><span>${f.note}</span></dd></div>`).join("")}
    </dl>
  </div>
</section>

<section class="section pains" aria-labelledby="dores-title">
  <div class="wrap">
    ${sectionHead("Você se identifica?", `Você se cuida, treina… <em>e o espelho ainda não responde?</em>`, "Glúteos mudam com o tempo, com o emagrecimento e com a gestação — e nem sempre o esforço na academia devolve a firmeza e o contorno que você gostaria de ver.", "section-head--center")}
    <div class="pains__grid">
      ${DORES.map((d, i) => `<article class="pain" data-reveal style="--i:${i}" data-tilt><span class="pain__num">0${i + 1}</span><h3>${d.title}</h3><p>${d.text}</p></article>`).join("")}
      <article class="pain pain--answer" data-reveal style="--i:5">
        <h3>A boa notícia</h3>
        <p>Dá para melhorar contorno, firmeza e qualidade da pele <strong>sem cirurgia</strong>, com um plano feito por dermatologista para o seu corpo.</p>
        ${ctaBtn("dores", "Quero minha avaliação", "btn--light")}
      </article>
    </div>
  </div>
</section>

<section class="section areas" data-theme="dark" aria-labelledby="areas-title">
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap areas__grid">
    <div class="areas__map" data-reveal data-draw>${areaMapSvg()}</div>
    <div class="areas__text">
      ${sectionHead("Mapa do tratamento", `Onde o preenchimento <em>atua</em>`, "Toque em cada área para entender o que pode ser trabalhado. O plano final é sempre definido na avaliação.")}
      <div class="areas__tabs" role="tablist" aria-label="Áreas tratadas">
        ${AREAS.map((a, i) => `<button class="area-tab" type="button" role="tab" id="tab-${a.id}" aria-controls="painel-${a.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-area="${i}"><span class="area-tab__dot"></span>${a.title}</button>`).join("")}
      </div>
      ${AREAS.map((a, i) => `<div class="area-panel" role="tabpanel" id="painel-${a.id}" aria-labelledby="tab-${a.id}"${i ? " hidden" : ""}><h3>${a.title}</h3><p>${a.text}</p></div>`).join("")}
    </div>
  </div>
</section>

<section class="section techniques" id="tecnicas" aria-labelledby="tecnicas-title">
  <div class="wrap">
    ${sectionHead("Técnicas", `Substâncias <em>reabsorvíveis</em>, escolhidas para o seu objetivo`, "Na dermatologia, o preenchimento de glúteos é feito com produtos regularizados pela Anvisa e absorvidos pelo organismo ao longo do tempo.", "section-head--center")}
    <div class="tech-grid">
      ${TECNICAS.map(
        (t, i) => `<article class="tech${i === 0 ? " tech--main" : ""}" data-reveal style="--i:${i}" data-tilt>
        <span class="tech__tag">${t.tag}</span>
        <h3>${t.title}</h3>
        <p>${t.text}</p>
        <ul>${t.bullets.map((b) => `<li>${ICON.check}<span>${b}</span></li>`).join("")}</ul>
      </article>`,
      ).join("")}
    </div>
    <p class="safety" data-reveal>${ICON.shield}<span><strong>Segurança em primeiro lugar:</strong> não utilizamos PMMA (polimetilmetacrilato) — substância permanente associada a complicações graves quando usada para volume corporal.</span></p>
  </div>
</section>

<section class="section collagen" data-theme="dark" aria-labelledby="colageno-title">
  <div class="collagen__art" data-parallax="0.14" aria-hidden="true">${picture("3d/colageno-horizontal", { alt: "", sizes: "(min-width: 900px) 70vw, 140vw", max: 1800 })}</div>
  <div class="wrap collagen__inner">
    ${sectionHead("Como age o bioestimulador", `Seu corpo produz o <em>próprio colágeno</em>`)}
    <ol class="collagen__steps">
      <li data-reveal style="--i:0"><span>1</span><div><h3>Aplicação em planos profundos</h3><p>Microesferas reabsorvíveis são distribuídas com cânula nas áreas planejadas.</p></div></li>
      <li data-reveal style="--i:1"><span>2</span><div><h3>Estímulo dos fibroblastos</h3><p>As células da pele são estimuladas a fabricar fibras novas de colágeno ao redor das microesferas.</p></div></li>
      <li data-reveal style="--i:2"><span>3</span><div><h3>Firmeza que aparece aos poucos</h3><p>Conforme a substância é absorvida, fica o colágeno novo: mais sustentação, contorno e qualidade de pele.</p></div></li>
    </ol>
  </div>
</section>

<section class="section fit" aria-labelledby="fit-title">
  <div class="wrap">
    ${sectionHead("Indicação", `Para quem é o <em>preenchimento de glúteos</em>`, undefined, "section-head--center")}
    <div class="fit__grid">
      <div class="fit__col fit__col--yes" data-reveal>
        <h3>${ICON.check} Indicado para</h3>
        <ul>${INDICADO.map((t) => `<li>${ICON.check}<span>${t}</span></li>`).join("")}</ul>
      </div>
      <div class="fit__col fit__col--no" data-reveal style="--i:1">
        <h3>${ICON.x} Quando não é indicado</h3>
        <ul>${CONTRAINDICADO.map((t) => `<li>${ICON.x}<span>${t}</span></li>`).join("")}</ul>
      </div>
    </div>
  </div>
</section>

<section class="section steps" id="como-funciona" aria-labelledby="etapas-title">
  <div class="wrap steps__grid">
    <div class="steps__aside">
      ${sectionHead("Passo a passo", `Como funciona, <em>do primeiro contato ao resultado</em>`, "Um processo médico, transparente e sem pressa — você entende cada etapa antes de decidir.")}
      <div data-reveal>${ctaBtn("etapas")}</div>
    </div>
    <div class="timeline" data-timeline>
      <span class="timeline__line" aria-hidden="true"><span class="timeline__progress"></span></span>
      <ol class="timeline__list">${ETAPAS.map((e, i) => `<li class="timeline__item" data-reveal style="--i:${i}"><span class="timeline__num">0${i + 1}</span><h3>${e.title}</h3><p>${e.text}</p></li>`).join("")}</ol>
    </div>
  </div>
</section>

<section class="section results" data-theme="dark" aria-labelledby="resultado-title">
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap">
    ${sectionHead("Linha do tempo", `Quando o resultado <em>aparece?</em>`, "Arraste para acompanhar a evolução mais comum com bioestimulador. Cada organismo responde no seu ritmo.", "section-head--center")}
    <div class="results__ui" data-results data-reveal>
      <div class="results__track">
        <div class="results__fill" aria-hidden="true"></div>
        <ol class="results__marks">${LINHA_DO_TEMPO.map((l, i) => `<li><button type="button" data-step="${i}"${i === 0 ? ' aria-current="step"' : ""}><span class="results__dot"></span><span class="results__when">${l.when}</span></button></li>`).join("")}</ol>
        <label class="sr-only" for="results-range">Momento após a aplicação</label>
        <input id="results-range" class="results__range" type="range" min="0" max="${LINHA_DO_TEMPO.length - 1}" step="1" value="0" aria-valuetext="${LINHA_DO_TEMPO[0].when}">
      </div>
      <div class="results__panels">
        ${LINHA_DO_TEMPO.map((l, i) => `<article class="results__panel${i === 0 ? " is-active" : ""}" data-panel="${i}"${i ? ' aria-hidden="true"' : ""}><p class="results__kicker">${l.when}</p><h3>${l.title}</h3><p>${l.text}</p></article>`).join("")}
      </div>
    </div>
    <p class="disclaimer" data-reveal>Resultados variam de pessoa para pessoa. As informações desta página são educativas e não substituem a consulta médica.</p>
  </div>
</section>

<section class="section compare" aria-labelledby="comparativo-title">
  <div class="wrap">
    ${sectionHead("Comparativo", `Preenchimento de glúteos <em>x cirurgia</em>`, "Opções diferentes para objetivos diferentes. Entender as diferenças ajuda a escolher com segurança.", "section-head--center")}
    <div class="table-wrap" data-reveal>
      <table class="compare__table">
        <caption class="sr-only">Comparação entre preenchimento de glúteos e cirurgia de glúteos</caption>
        <thead><tr><th scope="col">Critério</th><th scope="col" class="is-hl">Preenchimento</th><th scope="col">Cirurgia</th></tr></thead>
        <tbody>${COMPARATIVO.map((c) => `<tr><th scope="row">${c.item}</th><td class="is-hl">${c.preenchimento}</td><td>${c.cirurgia}</td></tr>`).join("")}</tbody>
      </table>
    </div>
  </div>
</section>

<section class="section doctor" aria-labelledby="dra-title">
  <div class="wrap doctor__grid">
    <div class="doctor__media" data-reveal="clip">
      <div class="arch arch--frame" data-parallax="-0.05">${picture("dra/dra-caroline-mourao-perfil", { alt: "Dra. Caroline Mourão, dermatologista responsável pelo preenchimento de glúteos", sizes: "(min-width: 900px) 420px, 86vw", max: 1080 })}</div>
    </div>
    <div class="doctor__text">
      <header data-reveal>
        <p class="eyebrow">Quem vai cuidar de você</p>
        <h2 class="section-title" id="dra-title">${SITE.doctor.name}, <em>dermatologista</em></h2>
        <p class="about__crm">${crmLine}</p>
      </header>
      <div class="diff-grid">
        ${DIFERENCIAIS.map((d, i) => `<div class="diff" data-reveal style="--i:${i}"><h3>${d.title}</h3><p>${d.text}</p></div>`).join("")}
      </div>
      <div data-reveal>${ctaBtn("dra", "Agendar com a Dra. Caroline", "btn--primary btn--lg")}</div>
    </div>
  </div>
</section>

<section class="section faq-section" id="perguntas-frequentes" aria-labelledby="faq-title">
  <div class="wrap faq-section__grid">
    <div class="faq-section__aside">
      ${sectionHead("Dúvidas frequentes", `Perguntas sobre <em>preenchimento de glúteos</em>`, "Não encontrou sua dúvida? Fale com a clínica pelo WhatsApp.")}
      <a class="btn btn--primary" href="${WA.gluteosDuvida}" target="_blank" rel="noopener" data-cta="lp-faq" data-reveal>${ICON.whatsapp}<span>Tirar uma dúvida</span></a>
    </div>
    ${faqList(FAQ)}
  </div>
</section>

<section class="section final-cta" data-theme="dark" aria-labelledby="final-title">
  <div class="grain" aria-hidden="true"></div>
  <div class="final-cta__art" data-parallax="-0.12" aria-hidden="true">${picture("3d/colageno-helice", { alt: "", sizes: "(min-width: 900px) 420px, 70vw", max: 800 })}</div>
  <div class="wrap final-cta__inner" data-reveal>
    <p class="eyebrow eyebrow--light">Avaliação individual</p>
    <h2 class="section-title" id="final-title">Seu contorno, <em>no seu tempo</em> — com quem entende de pele.</h2>
    <p>Agende sua avaliação com a Dra. Caroline Mourão e descubra qual plano faz sentido para o seu corpo.</p>
    ${ctaBtn("final")}
  </div>
</section>

${contactBlock(wa, "Agende sua <em>avaliação</em>", "Atendimento de segunda a sexta, das 9h às 20h, em Cerqueira César, São Paulo. O valor do tratamento é definido após a avaliação.")}

<div class="sticky-cta" data-sticky-cta>
  <p><strong>Preenchimento de glúteos</strong><span>Avaliação com dermatologista</span></p>
  <a class="btn btn--wa btn--sm" href="${wa}" target="_blank" rel="noopener" data-cta="lp-sticky">${ICON.whatsapp}<span>Agendar</span></a>
</div>
`;

  return {
    meta: {
      path: LP.path,
      title: LP.seoTitle,
      description: LP.description,
      ogImage: "/og-preenchimento-de-gluteos.jpg",
      ogImageAlt: "Preenchimento de Glúteos em São Paulo — Dra. Caroline Mourão",
      preload: preloadImage("cards/gluteos", "(min-width: 1000px) 420px, 78vw"),
      bodyClass: "page-lp",
      wa,
      jsonLd: [
        LD.clinic(),
        LD.doctor(),
        LD.website(),
        LD.webPage(LP.path, LP.seoTitle, LP.description, ["WebPage", "MedicalWebPage"], {
          about: { "@id": `${SITE.url}${LP.path}#procedimento` },
          mainEntity: { "@id": `${SITE.url}${LP.path}#procedimento` },
          audience: { "@type": "PeopleAudience", audienceType: "Pacientes" },
          dateModified: LP.updated,
          primaryImageOfPage: SITE.url + "/og-preenchimento-de-gluteos.jpg",
          speakable: { "@type": "SpeakableSpecification", cssSelector: [".capsule", ".faq__item h3"] },
          breadcrumb: { "@id": `${SITE.url}${LP.path}#breadcrumb` },
        }),
        { ...LD.breadcrumbs([{ name: "Início", path: "/" }, { name: "Preenchimento de glúteos", path: LP.path }]), "@id": `${SITE.url}${LP.path}#breadcrumb` },
        LD.gluteosProcedure(),
        LD.gluteosService(),
        LD.faqPage(FAQ, LP.path),
      ],
    },
    main,
  };
}

/* ================================= 404 ================================= */

export function notFound(): Page {
  return {
    meta: { path: "/404.html", title: `Página não encontrada | ${SITE.brand}`, description: "A página procurada não existe ou mudou de endereço.", noindex: true, bodyClass: "page-404" },
    main: `<section class="section notfound" data-theme="dark">
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap notfound__inner">
    <p class="eyebrow eyebrow--light">Erro 404</p>
    <h1 class="section-title">Esta página <em>não foi encontrada.</em></h1>
    <p>O endereço pode ter mudado. Que tal voltar para o início ou conhecer o preenchimento de glúteos?</p>
    <div class="hero__actions">
      <a class="btn btn--light btn--lg" href="/">Voltar ao início</a>
      <a class="btn btn--ghost-light btn--lg" href="/preenchimento-de-gluteos/">Preenchimento de glúteos ${ICON.arrow}</a>
    </div>
  </div>
</section>`,
  };
}
