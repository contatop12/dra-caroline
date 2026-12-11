/**
 * Aviso de cookies (LGPD), modelo opt-out: o GTM já carrega na primeira visita (script do <head>, src/build/gtm.ts).
 * "Não quero" nega o consentimento, apaga os cookies de medição e vale por 12 meses (nas visitas seguintes o GTM nem carrega).
 * "Entendi" só fecha o aviso. A escolha fica no cookie cm_consent (o mesmo nome de src/build/gtm.ts).
 */
type Choice = "granted" | "denied";

const COOKIE = "cm_consent";
const MAX_AGE = 60 * 60 * 24 * 365; // 12 meses

const w = window as unknown as { dataLayer: unknown[] };
w.dataLayer = w.dataLayer || [];
function gtag(..._args: unknown[]) { w.dataLayer.push(arguments); }

let current: Choice | null = null;

/** Envia um evento ao dataLayer (GTM), exceto se o visitante recusou. */
export function track(event: string, data: Record<string, unknown> = {}): void {
  if (current === "denied") return;
  w.dataLayer.push({ event, ...data });
}

function readChoice(): Choice | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=(granted|denied)`));
  return m ? (m[1] as Choice) : null;
}

function saveChoice(c: Choice): void {
  document.cookie = `${COOKIE}=${c}; max-age=${MAX_AGE}; path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

/** Apaga os cookies de medição no host atual e nos domínios pai. */
function clearTrackingCookies(): void {
  const re = /^(_ga.*|_gid|_gat.*|_gcl_.*|_fbp|_fbc|_clck|_clsk)$/;
  const parts = location.hostname.split(".");
  const domains = [""]; // host atual
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const pair of document.cookie.split("; ")) {
    const name = pair.split("=")[0];
    if (!re.test(name)) continue;
    for (const d of domains) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  }
}

function stopTracking(): void {
  gtag("consent", "update", { ad_storage: "denied", analytics_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  clearTrackingCookies();
}

export function initConsent(): void {
  current = readChoice();
  const bar = document.querySelector<HTMLElement>("[data-cookie-bar]");
  if (!bar) return; // sem GTM configurado não há aviso
  const root = document.documentElement;
  const show = () => {
    bar.hidden = false;
    root.style.setProperty("--cookie-h", `${bar.offsetHeight}px`);
  };
  if (!current) show();
  addEventListener("resize", () => { if (!bar.hidden) show(); });
  for (const b of Array.from(bar.querySelectorAll<HTMLButtonElement>("[data-cookie-choice]"))) {
    b.addEventListener("click", () => {
      const c = b.dataset.cookieChoice as Choice;
      current = c;
      saveChoice(c);
      bar.hidden = true;
      root.style.removeProperty("--cookie-h");
      if (c === "denied") stopTracking();
    });
  }
}
