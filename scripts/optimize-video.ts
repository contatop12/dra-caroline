/**
 * Converte o vídeo da clínica (media-src/video/clinica.mov, 1080x1920, ~53 MB) para web:
 * MP4 H.264 e WebM VP9 em 540x960, sem áudio (toca mudo, em loop), com faststart,
 * além do quadro de capa (poster) em media-src/img/clinica/. Requer ffmpeg no PATH.
 * `npm run video` — só quando o vídeo de origem mudar; as saídas ficam versionadas em public/media/.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "media-src", "video", "clinica.mov");
const OUT = join(ROOT, "public", "media");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "media-src", "img", "clinica"), { recursive: true });

const VF = "scale=540:960:flags=lanczos,fps=30,format=yuv420p";
const run = (args: string[]) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg falhou: " + args.join(" "));
};

run(["-i", SRC, "-an", "-vf", VF, "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-profile:v", "high", "-movflags", "+faststart", join(OUT, "clinica-540.mp4")]);
run(["-i", SRC, "-an", "-vf", VF, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "38", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", join(OUT, "clinica-540.webm")]);
run(["-ss", "1.2", "-i", SRC, "-frames:v", "1", "-vf", "scale=1080:1920", "-q:v", "2", join(ROOT, "media-src", "img", "clinica", "clinica-poster.jpg")]);
run(["-ss", "9.5", "-i", SRC, "-frames:v", "1", "-vf", "scale=1080:1920", "-q:v", "2", join(ROOT, "media-src", "img", "clinica", "clinica-consultorio.jpg")]);
run(["-ss", "5.5", "-i", SRC, "-frames:v", "1", "-vf", "scale=1080:1920", "-q:v", "2", join(ROOT, "media-src", "img", "clinica", "clinica-tecnologia.jpg")]);

for (const f of ["clinica-540.mp4", "clinica-540.webm"]) console.log(f, Math.round(statSync(join(OUT, f)).size / 1024), "KB");
