/**
 * Otimiza as mídias de media-src/ para public/ (AVIF + WebP responsivos, logos, favicons e
 * imagens sociais) e grava o manifesto src/content/images.json usado pelo build
 * (dimensões explícitas → sem CLS; cor dominante → placeholder).
 * Rodar quando as imagens mudarem: `npm run media`. As saídas são versionadas.
 */
import sharp, { type OverlayOptions } from "sharp";
import { mkdir, readdir, writeFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "media-src");
const PUB = join(ROOT, "public");
const OUT = join(PUB, "img");

interface Crop { left: number; top: number; width: number; height: number }
interface Preset {
  widths: number[];
  /** recorte relativo (0–1) aplicado antes de redimensionar */
  crop?: { x: number; y: number; w: number; h: number };
  quality?: { avif: number; webp: number };
}

const PRESETS: Record<string, Preset> = {
  // Cards do site original têm o título "queimado" na parte de baixo: recortamos e o título vira texto HTML
  cards: { widths: [360, 560, 800], crop: { x: 0, y: 0, w: 1, h: 0.6 } },
  dra: { widths: [480, 800, 1200, 1920] },
  clinica: { widths: [360, 540, 720] },
  "3d": { widths: [480, 800, 1200, 1800], quality: { avif: 58, webp: 84 } },
};

/** Recortes específicos por arquivo (relativos), quando diferentes do preset. */
const OVERRIDES: Record<string, Preset["crop"]> = {
  "dra/frase-dra-caroline": { x: 0.71, y: 0, w: 0.29, h: 1 },          // só a foto da doutora
  "cards/gluteos": { x: 0.12, y: 0, w: 0.76, h: 0.6 },                  // retrato para a landing page
};

/** Variações extras geradas a partir de um mesmo original (art direction). */
const VARIANTS: { from: string; group: string; name: string; crop: NonNullable<Preset["crop"]> }[] = [
  // banner horizontal → recorte quase quadrado centrado na doutora, para o hero no celular
  { from: "img/dra/banner-dra-caroline.png", group: "dra", name: "banner-dra-caroline-mobile", crop: { x: 0.52, y: 0, w: 0.48, h: 1 } },
];

export interface ImageEntry { w: number; h: number; widths: number[]; color: string }
const manifest: Record<string, ImageEntry> = {};

function toCrop(c: NonNullable<Preset["crop"]>, W: number, H: number): Crop {
  return { left: Math.round(c.x * W), top: Math.round(c.y * H), width: Math.round(c.w * W), height: Math.round(c.h * H) };
}

async function processImage(file: string, group: string, key: string, variant?: { name: string; crop: NonNullable<Preset["crop"]> }) {
  const p = PRESETS[group];
  const meta = await sharp(file).metadata();
  let img = sharp(file, { failOn: "none" }).rotate();
  let W = meta.width ?? 0, H = meta.height ?? 0;
  const crop = variant?.crop ?? OVERRIDES[key] ?? p.crop;
  if (crop) {
    const c = toCrop(crop, W, H);
    img = sharp(await img.extract(c).toBuffer());
    W = c.width; H = c.height;
  }
  const widths = p.widths.filter((w) => w <= W * 1.02);
  const maxPreset = p.widths[p.widths.length - 1];
  if (!widths.length || (W < maxPreset && widths[widths.length - 1] < W * 0.9)) widths.push(W);
  const uniq = [...new Set(widths)].sort((a, b) => a - b);
  const outDir = join(OUT, group);
  await mkdir(outDir, { recursive: true });
  const name = variant?.name ?? parse(file).name;
  const q = p.quality ?? { avif: 54, webp: 80 };
  let outW = 0, outH = 0;
  for (const w of uniq) {
    const base = img.clone().resize({ width: w, withoutEnlargement: true });
    const r = await base.clone().avif({ quality: q.avif, effort: 6 }).toFile(join(outDir, `${name}-${w}.avif`));
    await base.clone().webp({ quality: q.webp, effort: 6, alphaQuality: 90 }).toFile(join(outDir, `${name}-${w}.webp`));
    outW = r.width; outH = r.height;
  }
  const { dominant, isOpaque } = await img.clone().stats();
  const color = isOpaque ? "#" + [dominant.r, dominant.g, dominant.b].map((c) => c.toString(16).padStart(2, "0")).join("") : "transparent";
  manifest[key] = { w: outW, h: outH, widths: uniq, color };
  console.log(`${key.padEnd(44)} ${W}x${H} → [${uniq.join(", ")}]`);
}

/* ------------------------------- logos ------------------------------- */
async function logos() {
  const dir = join(OUT, "logo");
  await mkdir(dir, { recursive: true });
  for (const v of ["branco", "vinho"]) {
    const src = join(SRC, "img", "logo", `logo-${v}.png`);
    // apara bordas transparentes para o logo ocupar a caixa inteira
    const trimmed = await sharp(src).trim().toBuffer();
    for (const w of [220, 440]) {
      await sharp(trimmed).resize(w).webp({ quality: 90, alphaQuality: 100 }).toFile(join(dir, `logo-${v}-${w}.webp`));
    }
    await sharp(trimmed).resize(600).png({ compressionLevel: 9, palette: true }).toFile(join(dir, `logo-${v}.png`));
    const m = await sharp(join(dir, `logo-${v}-440.webp`)).metadata();
    manifest[`logo/logo-${v}`] = { w: m.width ?? 440, h: m.height ?? 120, widths: [220, 440], color: "transparent" };
  }
}

/* ------------------------------ favicons ------------------------------ */
const MONO = (size: number, maskable = false) => Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  ${maskable ? '<rect width="64" height="64" fill="#571038"/>' : '<rect width="64" height="64" rx="16" fill="#571038"/>'}
  <text x="32" y="${maskable ? 41 : 43}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${maskable ? 24 : 30}" letter-spacing="-1.5" fill="#EBDCCB">CM</text>
</svg>`);

function pngToIco(png: Buffer, size: number): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size, 0); entry.writeUInt8(size, 1); entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8); entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png]);
}

async function icons() {
  await writeFile(join(PUB, "favicon.svg"), MONO(64).toString().trim());
  await writeFile(join(PUB, "favicon.ico"), pngToIco(await sharp(MONO(32)).png().toBuffer(), 32));
  await sharp(MONO(180, true)).png().toFile(join(PUB, "apple-touch-icon.png"));
  await sharp(MONO(192)).png().toFile(join(PUB, "icon-192.png"));
  await sharp(MONO(512)).png().toFile(join(PUB, "icon-512.png"));
  await sharp(MONO(512, true)).png().toFile(join(PUB, "icon-maskable-512.png"));
}

/* ------------------------- imagens sociais (OG) ------------------------- */
const W = 1200, H = 630;
const svgText = (lines: { t: string; y: number; size: number; color: string; font?: string; italic?: boolean; spacing?: number }[], x = 80) =>
  lines
    .map((l) => `<text x="${x}" y="${l.y}" font-family="${l.font ?? "Georgia, serif"}" font-size="${l.size}" ${l.italic ? 'font-style="italic"' : ""} letter-spacing="${l.spacing ?? 0}" fill="${l.color}">${l.t}</text>`)
    .join("");

async function ogHome() {
  const bg = await sharp(join(SRC, "img", "dra", "banner-dra-caroline.png")).resize(W, H, { fit: "cover", position: "right" }).toBuffer();
  const logo = await sharp(join(SRC, "img", "logo", "logo-branco.png")).trim().resize(360).toBuffer();
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#1a0710" stop-opacity=".92"/><stop offset=".55" stop-color="#1a0710" stop-opacity=".55"/><stop offset="1" stop-color="#1a0710" stop-opacity="0"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    ${svgText([
      { t: "Dermatologia clínica e estética avançada", y: 380, size: 34, color: "#F3E6DA", italic: true },
      { t: "Cerqueira César · São Paulo", y: 430, size: 24, color: "#DAC7B6", font: "Segoe UI, Arial, sans-serif", spacing: 2 },
      { t: "CRM-SP 134.800 · RQE 40.444", y: 540, size: 20, color: "#BEAB88", font: "Segoe UI, Arial, sans-serif", spacing: 3 },
    ])}
    <rect x="80" y="470" width="90" height="2" fill="#BEAB88"/>
  </svg>`);
  await sharp(bg).composite([{ input: overlay }, { input: logo, left: 80, top: 150 }]).jpeg({ quality: 82, mozjpeg: true }).toFile(join(PUB, "og-home.jpg"));
}

async function ogGluteos() {
  const helixFile = join(SRC, "3d", "colageno-helice.png");
  const photo = await sharp(join(SRC, "img", "cards", "gluteos.webp"))
    .extract({ left: 80, top: 0, width: 640, height: 740 }).resize(380, 440, { fit: "cover" })
    .composite([{ input: Buffer.from(`<svg width="380" height="440"><rect width="380" height="440" rx="190" ry="190" fill="#fff"/></svg>`), blend: "dest-in" }])
    .png().toBuffer();
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><radialGradient id="r" cx=".78" cy=".45" r=".75"><stop offset="0" stop-color="#7a1a4f"/><stop offset="1" stop-color="#2a0817"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#r)"/>
    ${svgText([
      { t: "DRA. CAROLINE MOURÃO · DERMATOLOGISTA", y: 150, size: 20, color: "#DAC7B6", font: "Segoe UI, Arial, sans-serif", spacing: 4 },
      { t: "Preenchimento", y: 265, size: 78, color: "#FBF3EC" },
      { t: "de Glúteos", y: 352, size: 78, color: "#E9CFB5", italic: true },
      { t: "Contorno, firmeza e projeção sem cirurgia", y: 430, size: 28, color: "#F3E6DA", font: "Segoe UI, Arial, sans-serif" },
      { t: "Cerqueira César · São Paulo", y: 520, size: 22, color: "#BEAB88", font: "Segoe UI, Arial, sans-serif", spacing: 2 },
    ])}
  </svg>`);
  const layers: OverlayOptions[] = [{ input: photo, left: 760, top: 110 }];
  if (existsSync(helixFile)) layers.push({ input: await sharp(helixFile).resize(400).toBuffer(), left: 640, top: 190 });
  await sharp(bg).composite(layers).jpeg({ quality: 84, mozjpeg: true }).toFile(join(PUB, "og-preenchimento-de-gluteos.jpg"));
}

async function main() {
  for (const group of Object.keys(PRESETS)) {
    const dir = group === "3d" ? join(SRC, "3d") : join(SRC, "img", group);
    if (!existsSync(dir)) continue;
    for (const f of (await readdir(dir)).sort()) {
      if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
      await processImage(join(dir, f), group, `${group}/${parse(f).name}`);
    }
  }
  for (const v of VARIANTS) await processImage(join(SRC, v.from), v.group, `${v.group}/${v.name}`, v);
  await logos();
  await icons();
  await ogHome();
  await ogGluteos();
  await writeFile(join(ROOT, "src", "content", "images.json"), JSON.stringify(manifest, null, 1) + "\n");
  for (const f of ["og-home.jpg", "og-preenchimento-de-gluteos.jpg"]) console.log(f, Math.round((await stat(join(PUB, f))).size / 1024), "KB");
  console.log("manifesto:", Object.keys(manifest).length, "imagens");
}

main().catch((e) => { console.error(e); process.exit(1); });
