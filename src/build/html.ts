import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface ImageEntry { w: number; h: number; widths: number[]; color: string }
const IMAGES: Record<string, ImageEntry> = JSON.parse(
  readFileSync(fileURLToPath(new URL("../content/images.json", import.meta.url)), "utf8"),
);

/** Escapa texto para HTML. */
export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const imageEntry = (key: string) => {
  const e = IMAGES[key];
  if (!e) throw new Error(`Imagem não encontrada no manifesto: ${key}`);
  return e;
};

const dirOf = (key: string) => `/img/${key}`;

/** URL de uma variante (a maior por padrão) — para og:image, JSON-LD e preload. */
export function imageUrl(key: string, fmt: "webp" | "avif" = "webp", width?: number) {
  const e = imageEntry(key);
  const w = width && e.widths.includes(width) ? width : e.widths[e.widths.length - 1];
  return `${dirOf(key)}-${w}.${fmt}`;
}

export const srcset = (key: string, fmt: "webp" | "avif", max?: number) => {
  const e = imageEntry(key);
  const list = e.widths.filter((w) => !max || w <= max);
  return (list.length ? list : [e.widths[0]]).map((w) => `${dirOf(key)}-${w}.${fmt} ${w}w`).join(", ");
};

interface PicOpts {
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
  max?: number;
  /** atributos extras no <img> */
  attrs?: string;
  /** art direction: outra imagem para uma media query (ex.: recorte vertical no celular) */
  art?: { key: string; media: string; sizes: string; max?: number };
}

/** <picture> responsivo com AVIF + WebP, dimensões explícitas (sem CLS) e cor dominante de fundo. */
export function picture(key: string, o: PicOpts) {
  const e = imageEntry(key);
  const widths = e.widths.filter((w) => !o.max || w <= o.max);
  const list = widths.length ? widths : [e.widths[0]];
  const largest = list[list.length - 1];
  const fallback = `${dirOf(key)}-${list[Math.min(1, list.length - 1)]}.webp`;
  const h = Math.round((e.h / e.w) * largest);
  const bg = e.color !== "transparent" ? ` style="background-color:${e.color}"` : "";
  const art = o.art
    ? (() => {
        const a = imageEntry(o.art.key);
        const aw = Math.max(...a.widths.filter((w) => !o.art!.max || w <= o.art!.max));
        const ah = Math.round((a.h / a.w) * aw);
        return (["avif", "webp"] as const)
          .map((f) => `<source media="${o.art!.media}" type="image/${f}" srcset="${srcset(o.art!.key, f, o.art!.max)}" sizes="${o.art!.sizes}" width="${aw}" height="${ah}">`)
          .join("");
      })()
    : "";
  return `<picture>${art}<source type="image/avif" srcset="${srcset(key, "avif", o.max)}" sizes="${o.sizes}"><img src="${fallback}" srcset="${srcset(key, "webp", o.max)}" sizes="${o.sizes}" width="${largest}" height="${h}" alt="${esc(o.alt)}"${o.className ? ` class="${o.className}"` : ""} ${o.eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async"${bg}${o.attrs ? " " + o.attrs : ""}></picture>`;
}

/** Preload da imagem LCP com imagesrcset (AVIF). */
export const preloadImage = (key: string, sizes: string, max?: number, media?: string) =>
  `<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset(key, "avif", max)}" imagesizes="${sizes}"${media ? ` media="${media}"` : ""} fetchpriority="high">`;

/** Divide um texto em palavras animáveis (revelação do título). */
export const words = (html: string) =>
  html
    .split(/(<em>.*?<\/em>|\s+)/)
    .filter((t) => t && !/^\s+$/.test(t))
    .map((t, i) => {
      if (t.startsWith("<em>")) {
        const inner = t.slice(4, -5).split(/\s+/).map((w, j) => `<span class="w" style="--w:${i + j}"><span>${w}</span></span>`).join(" ");
        return `<em>${inner}</em>`;
      }
      return `<span class="w" style="--w:${i}"><span>${t}</span></span>`;
    })
    .join(" ");

/* ---------------- Ícones (SVG inline, stroke = currentColor) ---------------- */
const svg = (d: string, extra = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;

export const ICON = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowDown: svg('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  instagram: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  shield: svg('<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'),
  award: svg('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>'),
  spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  heart: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  play: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>`,
  pause: svg('<path d="M9 5v14M15 5v14"/>'),
  whatsapp: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.93 9.93 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.07.89.9-2.99-.2-.31a8.18 8.18 0 1 1 6.85 3.74zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06-.25-.12-1.04-.38-1.98-1.22a7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.31c-.23.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.16 1.73 2.64 4.2 3.7.58.25 1.04.4 1.4.52.59.19 1.12.16 1.55.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.06-.1-.22-.17-.47-.29z"/></svg>`,
};

/** Ícones de linha das queixas ("O que deseja melhorar?"), redesenhados a partir do site original. */
export const QUEIXA_ICON: Record<string, string> = {
  flacidez: svg('<path d="M8 4c-2 3-2 7 0 10 1.5 2.2 1.5 4 0 6"/><path d="M16 4c2 3 2 7 0 10-1.5 2.2-1.5 4 0 6"/><path d="M10 9c.7.6 1.3.6 2 0s1.3-.6 2 0"/>'),
  queixo: svg('<path d="M7 4c-1 4 0 8 2 11 1.6 2.4 4.4 2.4 6 0 2-3 3-7 2-11"/><path d="M10 18.5c1.3.8 2.7.8 4 0"/>'),
  acne: svg('<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1"/><circle cx="14.5" cy="9" r=".8"/><circle cx="13" cy="14.5" r="1.2"/>'),
  manchas: svg('<circle cx="12" cy="12" r="8"/><path d="M8.5 11.5c.6-1.4 2.2-1.6 3-.6.7.9-.2 2.3-1.4 2.1-.9-.1-1.9-.6-1.6-1.5zM13.5 14c.5-.8 1.6-.7 1.9.1.3.9-.9 1.6-1.6 1.1"/>'),
  gordura: svg('<path d="M8 3v4c-2 1.5-3 4-2.5 7 .4 2.4 2 4 2.5 7M16 3v4c2 1.5 3 4 2.5 7-.4 2.4-2 4-2.5 7"/><path d="M9.5 12c1.6 1 3.4 1 5 0"/>'),
  rugas: svg('<path d="M5 8c2-1.2 4-1.2 6 0M13 8c2-1.2 4-1.2 6 0M6 12c1.6-.8 3.2-.8 4.8 0M13.2 12c1.6-.8 3.2-.8 4.8 0M8 17c2.6 1.4 5.4 1.4 8 0"/>'),
  emagrecimento: svg('<path d="M4 12h3M17 12h3M6 9l-2 3 2 3M18 9l2 3-2 3"/><path d="M9 4c-1 5-1 11 0 16M15 4c1 5 1 11 0 16"/>'),
  gluteos: svg('<path d="M7 3c-1.5 4-2 8-1 11 .8 2.5 3 4 6 4s5.2-1.5 6-4c1-3 .5-7-1-11"/><path d="M12 11v6.5"/><path d="M7.5 15.5c1.4 1.4 3 2 4.5 2s3.1-.6 4.5-2"/>'),
};
