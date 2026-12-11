import { SITE, mapsUrl } from "../content/site.ts";
import { CATEGORIAS, SOBRE_TEXTO } from "../content/home.ts";
import { LP, RESUMO, FAQ, TECNICAS, ETAPAS, INDICADO, CONTRAINDICADO, LINHA_DO_TEMPO, COMPARATIVO, FATOS, type Faq } from "../content/gluteos.ts";
import { imageUrl } from "./html.ts";

const abs = (p: string) => (p.startsWith("http") ? p : SITE.url + p);
export const ORG_ID = `${SITE.url}/#clinica`;
export const DOCTOR_ID = `${SITE.url}/#dra-caroline-mourao`;
const SITE_ID = `${SITE.url}/#website`;

export function clinic() {
  return {
    "@type": "MedicalClinic",
    "@id": ORG_ID,
    name: SITE.clinic,
    alternateName: ["Clínica Dra. Caroline Mourão", "Dra. Caroline Mourão Dermatologia"],
    description: SITE.description,
    url: SITE.url + "/",
    logo: abs("/img/logo/logo-vinho.png"),
    image: [abs("/og-home.jpg"), abs(imageUrl("dra/hero-dra-caroline", "webp", 1200))],
    telephone: SITE.phoneE164,
    medicalSpecialty: "Dermatology",
    isAcceptingNewPatients: true,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua Cristiano Viana, 328, Sala 1012",
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.region,
      addressCountry: SITE.address.country,
    },
    areaServed: { "@type": "City", name: "São Paulo" },
    hasMap: mapsUrl,
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: SITE.hours.days, opens: SITE.hours.opens, closes: SITE.hours.closes },
    ],
    sameAs: [SITE.instagram],
    founder: { "@id": DOCTOR_ID },
    employee: { "@id": DOCTOR_ID },
    availableService: [
      ...CATEGORIAS.flatMap((c) => c.items.map((i) => ({
        "@type": "MedicalProcedure",
        name: i.title,
        ...(i.href ? { url: abs(i.href) } : {}),
      }))),
    ],
    contactPoint: { "@type": "ContactPoint", telephone: SITE.phoneE164, contactType: "appointments", availableLanguage: "Portuguese" },
  };
}

export function doctor() {
  return {
    "@type": "Person",
    "@id": DOCTOR_ID,
    name: SITE.doctor.name,
    jobTitle: SITE.doctor.role,
    description: SOBRE_TEXTO[0],
    image: abs(imageUrl("dra/dra-caroline-mourao-retrato", "webp", 800)),
    url: SITE.url + "/#dra-caroline",
    worksFor: { "@id": ORG_ID },
    knowsAbout: ["Dermatologia", "Cosmiatria", "Preenchimento de glúteos", "Bioestimuladores de colágeno", "Toxina botulínica", "Fios de PDO", "Laser"],
    hasCredential: [
      ...SITE.doctor.crm.map((c) => ({
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "Registro profissional",
        name: `${c.label} / ${c.rqe}`,
        recognizedBy: { "@type": "Organization", name: `Conselho Regional de Medicina (${c.state})` },
      })),
      { "@type": "EducationalOccupationalCredential", credentialCategory: "Título de especialista", name: "Especialista em Dermatologia", recognizedBy: { "@type": "Organization", name: "Sociedade Brasileira de Dermatologia" } },
      { "@type": "EducationalOccupationalCredential", credentialCategory: "Pós-graduação", name: "Pós-graduação em Cosmiatria", recognizedBy: { "@type": "CollegeOrUniversity", name: "Faculdade de Medicina da Universidade de São Paulo" } },
    ],
    sameAs: [SITE.instagram],
  };
}

export function website() {
  return { "@type": "WebSite", "@id": SITE_ID, url: SITE.url + "/", name: SITE.name, inLanguage: "pt-BR", publisher: { "@id": ORG_ID } };
}

export function webPage(path: string, title: string, description: string, type: string | string[] = "WebPage", extra: object = {}) {
  return {
    "@type": type,
    "@id": `${SITE.url}${path}#pagina`,
    url: SITE.url + path,
    name: title,
    description,
    inLanguage: "pt-BR",
    isPartOf: { "@id": SITE_ID },
    about: { "@id": ORG_ID },
    ...extra,
  };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: SITE.url + it.path })),
  };
}

export function faqPage(faq: Faq[], path: string) {
  return {
    "@type": "FAQPage",
    "@id": `${SITE.url}${path}#faq`,
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function gluteosProcedure() {
  return {
    "@type": "MedicalProcedure",
    "@id": `${SITE.url}${LP.path}#procedimento`,
    name: "Preenchimento de glúteos",
    alternateName: ["Bioestimulador de colágeno nos glúteos", "Preenchimento de bumbum sem cirurgia"],
    description: RESUMO,
    procedureType: "https://schema.org/PercutaneousProcedure",
    bodyLocation: "Glúteos",
    howPerformed: ETAPAS[2].text,
    preparation: ETAPAS[0].text,
    followup: ETAPAS[3].text,
    url: SITE.url + LP.path,
    image: abs(imageUrl("3d/colageno-helice", "webp", 1200)),
    performer: { "@id": DOCTOR_ID },
  };
}

export function gluteosService() {
  return {
    "@type": "Service",
    "@id": `${SITE.url}${LP.path}#servico`,
    name: "Preenchimento de glúteos em São Paulo",
    serviceType: "Preenchimento de glúteos",
    description: LP.description,
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "City", name: "São Paulo" },
    url: SITE.url + LP.path,
    availableChannel: { "@type": "ServiceChannel", serviceUrl: `${SITE.url}${LP.path}#avaliacao`, servicePhone: SITE.phoneE164 },
  };
}

export const ldScript = (graph: object[]) =>
  `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;

/* ------------------------- sitemap / robots / llms ------------------------- */

export interface SitemapEntry { path: string; lastmod: string; priority: number; images?: { loc: string; title: string }[] }

export function sitemapXml(entries: SitemapEntry[]) {
  const urls = entries
    .map(
      (e) => `  <url>
    <loc>${SITE.url}${e.path}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${e.priority.toFixed(1)}</priority>${(e.images ?? []).map((i) => `\n    <image:image><image:loc>${abs(i.loc)}</image:loc><image:title>${i.title}</image:title></image:image>`).join("")}
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

export function robotsTxt() {
  return `# ${SITE.name} (${SITE.url})
# Buscadores e assistentes de IA são bem-vindos para indexar e citar o conteúdo público.

User-agent: *
Allow: /
Disallow: /cdn-cgi/
Disallow: /api/

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# Assistentes e buscadores de IA (respostas com citação de fonte)
User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: GPTBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`;
}

export function llmsTxt() {
  return `# ${SITE.brand}: Dermatologia em São Paulo

> ${SITE.description} Médica responsável: ${SITE.doctor.name} (${SITE.doctor.crm.map((c) => `${c.label} / ${c.rqe}`).join("; ")}). Endereço: ${SITE.address.full}. Atendimento: ${SITE.hours.label}. WhatsApp: ${SITE.phoneDisplay}.

${SITE.doctor.credentials.map((c) => `- ${c}`).join("\n")}

## Páginas
- [Página inicial](${SITE.url}/): especialidades, tecnologias, procedimentos faciais e corporais, a médica, a clínica e contato.
- [Preenchimento de glúteos em São Paulo](${SITE.url}${LP.path}): ${RESUMO}

## Especialidades
${CATEGORIAS.map((c) => `### ${c.title}\n${c.items.map((i) => `- ${i.title}: ${i.summary}${i.href ? ` (${SITE.url}${i.href})` : ""}`).join("\n")}`).join("\n\n")}

## Contato
- WhatsApp: ${SITE.phoneDisplay} (https://wa.me/${SITE.whatsapp})
- Instagram: ${SITE.instagram}
- Endereço: ${SITE.address.full}
- Horário: ${SITE.hours.label}

## Opcional
- [Conteúdo completo em texto](${SITE.url}/llms-full.txt): todo o conteúdo do site em Markdown, incluindo as perguntas frequentes sobre preenchimento de glúteos.
`;
}

export function llmsFullTxt() {
  const out: string[] = [
    `# ${SITE.brand}: conteúdo completo`,
    "",
    SITE.description,
    "",
    `- Médica responsável: ${SITE.doctor.name}, ${SITE.doctor.role} (${SITE.doctor.crm.map((c) => `${c.label} / ${c.rqe}`).join("; ")})`,
    ...SITE.doctor.credentials.map((c) => `- ${c}`),
    `- Endereço: ${SITE.address.full}`,
    `- Horário: ${SITE.hours.label}`,
    `- WhatsApp: ${SITE.phoneDisplay}`,
    `- Instagram: ${SITE.instagram}`,
    "",
    "## Sobre",
    "",
    ...SOBRE_TEXTO.flatMap((p) => [p, ""]),
    "## Especialidades",
    "",
  ];
  for (const c of CATEGORIAS) out.push(`### ${c.title}`, c.intro, "", ...c.items.map((i) => `- **${i.title}:** ${i.summary}`), "");
  out.push(
    `## ${LP.title}`,
    `URL: ${SITE.url}${LP.path}`,
    "",
    "### Em resumo",
    RESUMO,
    "",
    ...FATOS.map((f) => `- ${f.label}: ${f.value} (${f.note})`),
    "",
    "### Técnicas",
    ...TECNICAS.flatMap((t) => [`#### ${t.title}`, t.text, ...t.bullets.map((b) => `- ${b}`), ""]),
    "### Para quem é indicado",
    ...INDICADO.map((i) => `- ${i}`),
    "",
    "### Quando não é indicado",
    ...CONTRAINDICADO.map((i) => `- ${i}`),
    "",
    "### Como funciona",
    ...ETAPAS.map((e, i) => `${i + 1}. **${e.title}:** ${e.text}`),
    "",
    "### Linha do tempo do resultado",
    ...LINHA_DO_TEMPO.map((l) => `- **${l.when}, ${l.title}:** ${l.text}`),
    "",
    "### Preenchimento x cirurgia",
    "| Item | Preenchimento de glúteos | Cirurgia |",
    "|---|---|---|",
    ...COMPARATIVO.map((c) => `| ${c.item} | ${c.preenchimento} | ${c.cirurgia} |`),
    "",
    "### Perguntas frequentes",
    "",
    ...FAQ.flatMap((f) => [`**${f.q}**`, f.a, ""]),
    "Resultados variam de pessoa para pessoa. As informações desta página são educativas e não substituem a consulta médica.",
  );
  return out.join("\n");
}
