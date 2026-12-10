/**
 * Renderiza as imagens 3D (Blender/Cycles) em media-src/3d/. Rodar só quando mudar a cena:
 * `npm run render3d` (BLENDER=<caminho do blender.exe> para sobrescrever o padrão).
 * Depois rode `npm run media` para gerar AVIF/WebP em public/img/3d/.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BLENDER = process.env.BLENDER ?? "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe";
if (!existsSync(BLENDER)) throw new Error(`Blender não encontrado em ${BLENDER}`);
const OUT = join(ROOT, "media-src", "3d");
mkdirSync(OUT, { recursive: true });

const SAMPLES = process.env.SAMPLES ?? "256";
const JOBS: [string, string, string][] = [
  ["colageno.py", "colageno-helice.png", "diagonal"],
  ["colageno.py", "colageno-horizontal.png", "horizontal"],
];

for (const [script, file, variant] of JOBS) {
  console.log(`→ ${file}`);
  const r = spawnSync(
    BLENDER,
    ["-b", "--factory-startup", "-P", join(ROOT, "scripts", "blender", script), "--", join(OUT, file), SAMPLES, variant],
    { stdio: ["ignore", "inherit", "inherit"] },
  );
  if (r.status !== 0) throw new Error(`Falha ao renderizar ${file}`);
}
