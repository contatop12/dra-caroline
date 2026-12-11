# Dra. Caroline Mourão — site + landing page de Preenchimento de Glúteos

Site estático (HTML, CSS e TypeScript, sem framework) da dermatologista Dra. Caroline Mourão,
reconstruído a partir de <https://carolinemourao.com.br> e publicado em **Cloudflare Workers** (Static Assets).

| Rota | Página |
| --- | --- |
| `/` | Home: especialidades, queixas, sobre, clínica (vídeo), frase, contato |
| `/preenchimento-de-gluteos/` | Landing page isolada (sem menu) focada em preenchimento de glúteos, com formulário |
| `/preenchimento-de-gluteos/obrigado/` | Página de obrigado (noindex): leva ao WhatsApp com as respostas |
| `/api/lead` | `POST` do formulário (Worker) |
| `/404.html` | Página de erro |

## Comandos

```bash
npm install
npm run dev        # build + wrangler dev (http://localhost:8787)
npm run check      # typecheck + build + QA do dist/ (title, description, canonical, JSON-LD, links, alt, crédito P12)
npm run deploy     # build + wrangler deploy
```

Mídia (só quando os originais em `media-src/` mudarem; as saídas em `public/` são versionadas):

```bash
npm run media      # imagens → AVIF + WebP responsivos, logos, favicons, imagens OG e src/content/images.json
npm run video      # media-src/video/clinica.mov → MP4 (H.264) + WebM (VP9) 540×960 + posters (requer ffmpeg)
npm run render3d   # renders 3D da hélice de colágeno (requer Blender 5.x; GPU opcional)
```

> O vídeo original `media-src/video/clinica.mov` (53 MB) não vai para o Git. Guarde-o fora do repositório.

A foto do hero da home (`media-src/img/dra/hero-dra-caroline.png`, 2304×1152) é a foto original da doutora com o
fundo ampliado por IA (outpaint via Codex) para dar respiro ao título; rosto, cabelo e roupa mantêm os pixels originais.
O banner original fica em `media-src/originais/` (fora do processamento).

## Estrutura

```text
src/
  content/   textos e dados (site.ts = NAP/CRM/WhatsApp, home.ts, gluteos.ts, images.json gerado)
  build/     gerador estático: layout, páginas, SEO (JSON-LD, sitemap, robots, llms), build.ts
  client/    main.ts: animações de scroll e interações (sem dependências)
  styles/    main.css: design system e seções
  worker/    index.ts: redirects 301 das URLs antigas do WordPress, POST /api/lead e noindex no *.workers.dev
scripts/     otimização de imagens/vídeo, render 3D (Blender) e QA do dist/
media-src/   originais (imagens, renders 3D)
public/      mídia otimizada copiada para dist/
dist/        saída do build (não versionada)
```

Para alterar telefone, endereço, horário, CRM ou links, edite **apenas** `src/content/site.ts` — tudo
(páginas, rodapé, JSON-LD, llms.txt) é gerado a partir dele.

## Landing page e formulário

A landing page não tem menu nem links para outras páginas (só o crédito da P12 no rodapé): todos os CTAs levam ao
formulário `#avaliacao`, em 3 etapas com perguntas condicionais:

1. **Objetivo**: o que quer melhorar (múltipla escolha) e quando quer começar.
2. **Histórico**: já fez procedimento nos glúteos? Se *sim*, abre "qual" e "há quanto tempo" (PMMA mostra um aviso);
   gestante ou amamentando? Se *sim*, mostra o aviso de contraindicação (a pessoa pode seguir).
3. **Contato**: nome, WhatsApp (máscara e validação), melhor período, observação opcional e consentimento (LGPD).

Ao enviar, o navegador faz `POST /api/lead` e segue para `/preenchimento-de-gluteos/obrigado/`, que monta a mensagem
do WhatsApp com as respostas e abre o WhatsApp sozinho em 5 segundos (o botão fica disponível). Sem JavaScript, o
formulário continua funcionando (validação nativa e redirect 303 do Worker).

O Worker valida os campos, ignora robôs (campo honeypot), recusa outras origens e **não grava nome nem telefone nos
logs**. Para receber cada lead também num CRM, planilha ou n8n, cadastre o secret com a URL do webhook (JSON):

```bash
npx wrangler secret put LEAD_WEBHOOK_URL
```

Sem o secret, o lead chega só pelo WhatsApp. UTMs, `gclid` e `fbclid` da URL de entrada vão junto no payload.
Eventos para GTM/Analytics no `dataLayer`: `cta_click`, `form_step`, `form_submit` e `generate_lead` (na página de obrigado).

## SEO, GEO e AEO

- `title`, `description`, canonical para `https://carolinemourao.com.br`, Open Graph/Twitter com imagens 1200×630.
- JSON-LD (`@graph`): `MedicalClinic`, `Person` (CRM/RQE e títulos), `WebSite`, `WebPage`/`MedicalWebPage`,
  `MedicalProcedure`, `Service`, `FAQPage` e `speakable`.
- Bloco "Em resumo" com resposta direta e FAQ visível = schema (respostas para buscadores e IAs).
- `sitemap.xml` (com imagens), `robots.txt` (libera crawlers de IA), `llms.txt` e `llms-full.txt`.
- Redirects 301 das URLs antigas (`/home2-2/`, `wp-sitemap.xml`, `/feed/`, variações de "glúteos" etc.) no Worker.
- No domínio `*.workers.dev` o Worker envia `X-Robots-Tag: noindex` para não competir com o domínio oficial.

## Performance

- Imagens AVIF + WebP com `srcset`/`sizes`, largura/altura explícitas e cor dominante (sem CLS);
  art direction no hero da home (recorte vertical no celular).
- Fontes variáveis self-hosted (Cormorant + Jost, subset latin) com `preload` e fallback métrico.
- Imagem LCP com `preload` + `fetchpriority="high"`; demais imagens `lazy`.
- Vídeo sem áudio, `preload="none"`, toca só quando visível; mapa do Google carrega no clique.
- Speculation Rules (prerender) na home e prefetch da página de obrigado na landing page; cache imutável para `/assets/` (nomes com hash) e `/fonts/`,
  30 dias + `stale-while-revalidate` para `/img/` e `/media/` (regras geradas em `dist/_headers`).
- `prefers-reduced-motion` respeitado em todas as animações (inclui o autoplay do vídeo).

## Deploy (Cloudflare Workers)

`wrangler.jsonc` publica o Worker `dra-caroline` com os arquivos de `dist/` (binding `ASSETS`).
Autentique com `npx wrangler login` (ou `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` no ambiente) e rode `npm run deploy`.

Para apontar o domínio oficial: adicione a zona `carolinemourao.com.br` à conta Cloudflare, descomente o bloco
`routes` em `wrangler.jsonc` (custom domain) e publique de novo. Até lá o site fica no endereço `*.workers.dev`.

## Conformidade (CFM)

Sem promessa de resultado, sem fotos de antes/depois e sem depoimentos. Nome da médica com CRM/RQE em todas as
páginas e aviso de que os resultados variam e o conteúdo não substitui a consulta.

---

Desenvolvido por [P12 Digital](https://p12digital.com.br/).
