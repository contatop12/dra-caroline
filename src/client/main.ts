/**
 * Interações do site — sem dependências.
 * Tudo é aprimoramento progressivo: sem JS o conteúdo continua visível e navegável.
 */
import { track, initConsent } from "./consent.ts";
import { telefoneBrasileiro } from "../worker/antispam.ts";

const root = document.documentElement;
root.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
const saveData = Boolean(conn?.saveData);

const $ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => ctx.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => Array.from(ctx.querySelectorAll<T>(sel));


/** sessionStorage com tolerância a modo privado / storage bloqueado. */
const store = {
  get<T>(key: string): T | null {
    try { return JSON.parse(sessionStorage.getItem(key) || "null") as T | null; } catch { return null; }
  },
  set(key: string, value: unknown) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* sem storage: segue sem persistir */ }
  },
};

/* ----------------------------- revelação inicial ----------------------------- */
requestAnimationFrame(() => document.body.classList.add("is-ready"));

/* --------------------------------- header --------------------------------- */
function initHeader() {
  const header = $("[data-header]");
  if (!header) return;
  const toggle = $<HTMLButtonElement>(".nav-toggle", header);
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    const goingDown = y > lastY && y > 400;
    header.classList.toggle("is-hidden", goingDown && !document.body.classList.contains("nav-open"));
    lastY = y;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const close = () => {
    document.body.classList.remove("nav-open");
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "Abrir menu");
  };
  toggle?.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });
  $$("#site-nav a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => e.key === "Escape" && close());
}

/* ------------------------------ revelação no scroll ------------------------------ */
function initReveal() {
  const items = $$("[data-reveal], [data-draw], .timeline__item");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    items.forEach((el) => el.classList.add("is-in", "is-drawn"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        if (e.target.hasAttribute("data-draw")) e.target.classList.add("is-drawn");
        io.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );
  items.forEach((el) => io.observe(el));
}

/* -------------------------------- parallax -------------------------------- */
function initParallax() {
  if (reduceMotion) return;
  const els = $$("[data-parallax]").map((el) => ({ el, speed: parseFloat(el.dataset.parallax || "0") }));
  if (!els.length) return;
  const visible = new Set<HTMLElement>();
  const io = new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement))), { rootMargin: "20% 0px" });
  els.forEach(({ el }) => io.observe(el));
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    for (const { el, speed } of els) {
      if (!visible.has(el)) continue;
      const r = el.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  };
  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
}

/* ------------------------ tilt e botões magnéticos ------------------------ */
function initPointerFx() {
  if (!finePointer || reduceMotion) return;
  $$("[data-tilt]").forEach((card) => {
    const target = $(".proc__link", card) ?? card;
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      target.style.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
      target.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    });
    card.addEventListener("pointerleave", () => {
      target.style.setProperty("--ry", "0deg");
      target.style.setProperty("--rx", "0deg");
    });
  });
  $$("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.3).toFixed(1)}px)`;
    });
    btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
  });
  // brilho que segue o cursor no hero da landing page
  const glow = $("[data-glow]");
  const hero = glow?.parentElement;
  if (glow && hero) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      glow.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
      glow.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  }
}

/* ------------------------- navegação de categorias ------------------------- */
function initCatNav() {
  const links = $$<HTMLAnchorElement>(".cat-nav a");
  if (!links.length) return;
  const map = new Map(links.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((l) => l.classList.remove("is-active"));
        map.get(e.target.id)?.classList.add("is-active");
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* ------------------------------- vídeo da clínica ------------------------------- */
function initVideo() {
  const fig = $("[data-video]");
  const video = fig ? $<HTMLVideoElement>("video", fig) : null;
  const btn = fig ? $<HTMLButtonElement>("[data-video-toggle]", fig) : null;
  if (!fig || !video || !btn) return;
  let userPaused = reduceMotion || saveData;
  const setState = (paused: boolean) => {
    fig.classList.toggle("is-paused", paused);
    btn.setAttribute("aria-label", paused ? "Reproduzir vídeo" : "Pausar vídeo");
  };
  setState(true);
  btn.addEventListener("click", () => {
    if (video.paused) { userPaused = false; video.play().catch(() => {}); } else { userPaused = true; video.pause(); }
  });
  video.addEventListener("play", () => setState(false));
  video.addEventListener("pause", () => setState(true));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !userPaused) video.play().catch(() => setState(true));
    else if (!e.isIntersecting) video.pause();
  }, { threshold: 0.35 }).observe(fig);
}

/* --------------------------------- mapa --------------------------------- */
function initMap() {
  $$("[data-map]").forEach((box) => {
    const load = () => {
      if (box.querySelector("iframe")) return;
      const f = document.createElement("iframe");
      f.src = box.dataset.src || "";
      f.title = "Mapa: localização da clínica";
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      f.allowFullscreen = true;
      box.appendChild(f);
      f.addEventListener("load", () => box.querySelector(".map__placeholder")?.remove(), { once: true });
    };
    $("[data-map-load]", box)?.addEventListener("click", load);
  });
}

/* ------------------------------ mapa de áreas ------------------------------ */
function initAreas() {
  const tabs = $$<HTMLButtonElement>(".area-tab");
  if (!tabs.length) return;
  const spots = $$<SVGGElement>(".hotspot");
  const select = (i: number, focus = false) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls") || "");
      if (panel) panel.hidden = !on;
      spots[k]?.classList.toggle("is-active", on);
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    t.addEventListener("keydown", (e) => {
      const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (dir) { e.preventDefault(); select((i + dir + tabs.length) % tabs.length, true); }
    });
  });
  spots.forEach((s, i) => s.addEventListener("click", () => select(i)));
  select(0);
}

/* ------------------------- linha do tempo do resultado ------------------------- */
function initResults() {
  const ui = $("[data-results]");
  if (!ui) return;
  const range = $<HTMLInputElement>(".results__range", ui)!;
  const buttons = $$<HTMLButtonElement>("[data-step]", ui);
  const panels = $$("[data-panel]", ui);
  const max = buttons.length - 1;
  let auto: number | undefined;
  const go = (i: number) => {
    range.value = String(i);
    ui.style.setProperty("--rp", String(i / max));
    const fill = $(".results__fill", ui);
    fill?.style.setProperty("--rp", String(i / max));
    buttons.forEach((b, k) => {
      b.classList.toggle("is-done", k <= i);
      if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    panels.forEach((p, k) => {
      p.classList.toggle("is-active", k === i);
      p.setAttribute("aria-hidden", String(k !== i));
    });
    range.setAttribute("aria-valuetext", buttons[i].textContent?.trim() || "");
  };
  const stop = () => window.clearInterval(auto);
  range.addEventListener("input", () => { stop(); go(Number(range.value)); });
  buttons.forEach((b, i) => b.addEventListener("click", () => { stop(); go(i); }));
  go(0);
  // avança sozinho uma vez quando aparece na tela (até a pessoa interagir)
  if (!reduceMotion) {
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      let i = 0;
      auto = window.setInterval(() => { i += 1; if (i > max) return stop(); go(i); }, 2200);
    }, { threshold: 0.5 }).observe(ui);
  }
}

/* --------------------- progresso da linha do passo a passo --------------------- */
function initTimeline() {
  const tl = $("[data-timeline]");
  if (!tl) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = tl.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
    tl.style.setProperty("--p", p.toFixed(3));
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* --------------------------- FAQ com altura animada --------------------------- */
function initFaq() {
  if (reduceMotion) return;
  $$<HTMLDetailsElement>(".faq__item").forEach((d) => {
    const summary = $("summary", d)!;
    const body = $(".faq__body", d)!;
    summary.addEventListener("click", (e) => {
      e.preventDefault();
      if (d.open) {
        const h = body.offsetHeight;
        body.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        const h = body.offsetHeight;
        body.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    });
  });
}

/* ----------------------------- CTA fixo (mobile) ----------------------------- */
function initStickyCta() {
  const bar = $("[data-sticky-cta]");
  const hero = $(".lp-hero");
  if (!bar || !hero) return;
  // esconde a barra enquanto o hero, o contato ou o rodapé estão na tela (não cobre o crédito do rodapé)
  const blockers = [$("#contato"), $("#avaliacao"), $(".site-footer")].filter((el): el is HTMLElement => !!el);
  const inView = new Set<Element>();
  let heroOut = false;
  const sync = () => bar.classList.toggle("is-visible", heroOut && inView.size === 0);
  new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; sync(); }).observe(hero);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
    sync();
  });
  blockers.forEach((el) => io.observe(el));
}

/* ------------------------- rastreio leve de cliques em CTA ------------------------- */
function initCtaTracking() {
  document.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("[data-cta]");
    if (a) track("cta_click", { cta: a.dataset.cta, href: a.href });
  });
}

/* --------------------- UTMs de anúncios (guardadas na sessão) --------------------- */
const TRACKING_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"];
function initUtm() {
  const q = new URLSearchParams(location.search);
  const found = TRACKING_KEYS.filter((k) => q.get(k));
  if (found.length) store.set("utm", Object.fromEntries(found.map((k) => [k, q.get(k)!.slice(0, 200)])));
}

/* -------------------- formulário de avaliação (landing page) -------------------- */
const LEAD_KEY = "lead-gluteos";
interface Lead {
  nome: string; objetivo: string[]; inicio: string; ja_fez: string; procedimento: string[];
  tempo: string; gestante: string; periodo: string; mensagem: string;
}

const PHONE_MSG = "Confira o WhatsApp: informe um número válido, com DDD, por exemplo (11) 91234-5678.";

function formatPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
}

function initLeadForm() {
  const form = $<HTMLFormElement>("[data-lead-form]");
  if (!form) return;
  form.noValidate = true; // validação por etapa (sem JS, vale a validação nativa do navegador)
  form.classList.add("is-enhanced");
  const steps = $$(".lead-step", form);
  const dots = $$("[data-dot]", form);
  const bar = $("[data-progress]", form);
  const live = $("[data-step-live]", form);
  const prev = $<HTMLButtonElement>("[data-prev]", form)!;
  const next = $<HTMLButtonElement>("[data-next]", form)!;
  const submit = $<HTMLButtonElement>("[data-submit]", form)!;
  const conds = $$("[data-show-if]", form);
  const phone = $<HTMLInputElement>("[data-phone]", form);
  let current = 0;

  const checked = (name: string) => $$<HTMLInputElement>(`input[name="${name}"]:checked:not(:disabled)`, form).map((i) => i.value);

  // perguntas condicionais: mostra/oculta e desliga os campos ocultos (não são enviados nem validados)
  const syncConditions = () => {
    for (const el of conds) {
      const [name, value] = (el.dataset.showIf || "").split("=");
      const parentHidden = Boolean(el.parentElement?.closest("[data-show-if][hidden]"));
      const show = !parentHidden && checked(name).includes(value);
      if (el.hidden === !show) continue;
      el.hidden = !show;
      $$<HTMLInputElement>("input, textarea", el).forEach((i) => {
        i.disabled = !show;
        if (i.hasAttribute("data-req")) i.required = show;
      });
      if (show && !reduceMotion) el.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: "cubic-bezier(.22,1,.36,1)" });
    }
  };

  const firstInvalid = (step: HTMLElement) => {
    for (const g of $$("[data-group-required]", step)) {
      const boxes = $$<HTMLInputElement>("input[type=checkbox]", g).filter((b) => !b.disabled);
      if (boxes.length) boxes[0].setCustomValidity(boxes.some((b) => b.checked) ? "" : "Escolha pelo menos uma opção.");
    }
    if (phone && step.contains(phone)) {
      phone.setCustomValidity(phone.value.trim() === "" || telefoneBrasileiro(phone.value) ? "" : PHONE_MSG);
    }
    return $$<HTMLInputElement>("input, textarea", step).find((i) => !i.disabled && !i.closest("[hidden]") && !i.checkValidity()) ?? null;
  };

  const validate = (step: HTMLElement) => {
    const bad = firstInvalid(step);
    if (!bad) return true;
    bad.closest(".q, .field, .consent")?.classList.add("has-error");
    bad.reportValidity();
    return false;
  };

  const show = (i: number, focus = true) => {
    current = i;
    steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
    dots.forEach((d, k) => { d.classList.toggle("is-active", k === i); d.classList.toggle("is-done", k < i); });
    bar?.style.setProperty("--p", String((i + 1) / steps.length));
    prev.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    submit.hidden = i !== steps.length - 1;
    const title = $(".lead-step__title", steps[i]);
    if (live) live.textContent = `Etapa ${i + 1} de ${steps.length}: ${title?.textContent ?? ""}`;
    if (!focus) return;
    title?.focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  next.addEventListener("click", () => {
    if (!validate(steps[current])) return;
    track("form_step", { form: "gluteos", step: current + 1 });
    show(current + 1);
  });
  prev.addEventListener("click", () => show(current - 1));

  form.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    syncConditions();
    t.closest(".has-error")?.classList.remove("has-error");
    const g = t.closest("[data-group-required]");
    if (g) $<HTMLInputElement>("input", g)?.setCustomValidity("");
  });
  form.addEventListener("input", (e) => (e.target as Element).closest(".has-error")?.classList.remove("has-error"));
  // Enter num campo de texto avança a etapa em vez de enviar o formulário
  form.addEventListener("keydown", (e) => {
    const t = e.target as HTMLElement;
    if (e.key === "Enter" && t.tagName === "INPUT" && current < steps.length - 1) { e.preventDefault(); next.click(); }
  });
  phone?.addEventListener("input", () => { phone.value = formatPhone(phone.value); phone.setCustomValidity(""); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    for (let k = 0; k < steps.length; k++) {
      if (firstInvalid(steps[k])) { if (k !== current) show(k); validate(steps[k]); return; }
    }
    submit.disabled = true;
    submit.classList.add("is-loading");
    const data = new FormData(form);
    Object.entries(store.get<Record<string, string>>("utm") ?? {}).forEach(([k, v]) => data.append(k, v));
    const one = (k: string) => String(data.get(k) ?? "").trim();
    const lead: Lead = {
      nome: one("nome"), objetivo: data.getAll("objetivo").map(String), inicio: one("inicio"), ja_fez: one("ja_fez"),
      procedimento: data.getAll("procedimento").map(String), tempo: one("tempo"), gestante: one("gestante"),
      periodo: one("periodo"), mensagem: one("mensagem"),
    };
    store.set(LEAD_KEY, lead);
    track("form_submit", { form: "gluteos" });
    // envia o lead ao Worker (webhook/CRM); se falhar, o contato segue pelo WhatsApp na página de obrigado
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 4000);
    try {
      const res = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" }, signal: ctrl.signal, keepalive: true });
      if (res.status === 422) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        if (body.error === "telefone" && phone) {
          // o Worker recusou o número: volta ao passo do telefone e mostra a mensagem
          submit.disabled = false;
          submit.classList.remove("is-loading");
          const k = Math.max(0, steps.findIndex((s) => s.contains(phone)));
          if (k !== current) show(k, false);
          phone.setCustomValidity(PHONE_MSG);
          validate(steps[k]);
          return;
        }
      }
    } catch { /* segue para o obrigado */ } finally { window.clearTimeout(timer); }
    location.assign(form.dataset.thanks || "/");
  });

  syncConditions();
  show(0, false);
}

/* ---------------- página de obrigado: mensagem pronta e ida ao WhatsApp ---------------- */
function initThanks() {
  const btn = $<HTMLAnchorElement>("[data-wa-final]");
  const lead = store.get<Lead>(LEAD_KEY);
  if (!btn || !lead) return;
  const list = (v: string[] | string) => (Array.isArray(v) ? v.join(", ") : v || "").trim();
  const historico = lead.ja_fez === "Sim"
    ? ["Sim", list(lead.procedimento), lead.tempo ? `há ${lead.tempo.toLowerCase().replace(/^há /, "")}` : ""].filter(Boolean).join(", ")
    : lead.ja_fez;
  const rows = ([
    ["Objetivo", list(lead.objetivo)],
    ["Quando começar", lead.inicio],
    ["Procedimento anterior nos glúteos", historico],
    ["Gestante ou amamentando", lead.gestante],
    ["Melhor período para contato", lead.periodo],
    ["Observação", lead.mensagem],
  ] as [string, string][]).filter(([, v]) => v);
  const text = [`Olá! Sou ${lead.nome} e vim pela página de preenchimento de glúteos. Quero agendar minha avaliação.`, "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n");
  btn.href = `${btn.href.split("?")[0]}?text=${encodeURIComponent(text)}`;

  const first = lead.nome.split(/\s+/)[0];
  const hello = $("[data-thanks-hello]");
  if (hello && first) hello.textContent = `Tudo certo, ${first}!`;
  const dl = $("[data-summary]");
  if (dl && rows.length) {
    rows.forEach(([k, v]) => {
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      dl.append(dt, dd);
    });
    dl.hidden = false;
  }
  if (!store.get<boolean>("lead-gluteos-tracked")) { track("generate_lead", { form: "gluteos" }); store.set("lead-gluteos-tracked", true); }

  // redireciona sozinho em 5 s (o botão continua disponível para quem preferir tocar)
  const box = $("[data-countdown]");
  const num = $("[data-count]");
  const start = () => {
    let n = 5;
    if (box) box.hidden = false;
    const timer = window.setInterval(() => {
      n -= 1;
      if (num) num.textContent = String(n);
      if (n <= 0) { window.clearInterval(timer); location.assign(btn.href); }
    }, 1000);
    btn.addEventListener("click", () => { window.clearInterval(timer); if (box) box.hidden = true; });
  };
  const doc = document as Document & { prerendering?: boolean };
  if (doc.prerendering) document.addEventListener("prerenderingchange", start, { once: true });
  else start();
}

initHeader();
initReveal();
initParallax();
initPointerFx();
initCatNav();
initVideo();
initMap();
initAreas();
initResults();
initTimeline();
initFaq();
initStickyCta();
initConsent();
initCtaTracking();
initUtm();
initLeadForm();
initThanks();
