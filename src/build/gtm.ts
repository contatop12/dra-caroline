import { createHash } from "node:crypto";
import { GTM_ID } from "../content/site.ts";

/** Nome do cookie com a escolha do aviso de cookies ("granted" | "denied"); o mesmo nome é usado em src/client/consent.ts. */
export const CONSENT_COOKIE = "cm_consent";

export const gtmEnabled = GTM_ID.trim() !== "";

/**
 * Script do <head>: Consent Mode v2 liberado por padrão (modelo opt-out) e carrega o GTM em qualquer host,
 * menos localhost/127.0.0.1. Quem já clicou em "Não quero" fica com tudo negado e o GTM nem carrega.
 * Fica em uma linha só porque o minificador de HTML do build apara as linhas.
 */
export const gtmHeadScript = gtmEnabled
  ? `(function(){window.dataLayer=window.dataLayer||[];var h=location.hostname;if(h==='localhost'||h==='127.0.0.1'||h==='[::1]')return;var d=/(?:^|; )${CONSENT_COOKIE}=denied/.test(document.cookie);function g(){dataLayer.push(arguments)}var v=d?'denied':'granted';g('consent','default',{ad_storage:v,ad_user_data:v,ad_personalization:v,analytics_storage:v});if(d)return;dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});var s=document.createElement('script');s.async=true;s.id='gtm-js';s.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';document.head.appendChild(s)})();`
  : "";

export const gtmHead = () => (gtmEnabled ? `<script>${gtmHeadScript}</script>` : "");

export const gtmNoscript = () =>
  gtmEnabled
    ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
    : "";

/** Acréscimos à Content-Security-Policy quando o GTM está ligado (script inline liberado por hash). */
export function gtmCsp() {
  if (!gtmEnabled) return { script: "", img: "", frame: "", connect: "" };
  const hash = createHash("sha256").update(gtmHeadScript).digest("base64");
  return {
    script: ` 'sha256-${hash}' https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net`,
    img: " https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.googletagmanager.com https://www.google.com https://www.google.com.br https://googleads.g.doubleclick.net https://www.facebook.com https://www.googleadservices.com",
    frame: " https://www.googletagmanager.com",
    connect: " https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net https://www.google.com https://www.google.com.br https://googleads.g.doubleclick.net https://www.googleadservices.com https://www.facebook.com https://connect.facebook.net",
  };
}
