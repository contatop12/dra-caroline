/** Conteúdo da página inicial (clone do site original, com títulos em texto real e descrições curtas). */
export interface Procedimento {
  slug: string;
  title: string;
  image: string;   // chave do manifesto de imagens
  summary: string;
  href?: string;   // página própria (quando existir)
}

export interface Categoria {
  id: string;
  eyebrow: string;
  title: string;
  intro: string;
  items: Procedimento[];
}

export const CATEGORIAS: Categoria[] = [
  {
    id: "tecnologias",
    eyebrow: "01 · Tecnologias",
    title: "Tecnologias",
    intro: "Equipamentos de última geração para tratar flacidez, textura, manchas e qualidade da pele com segurança.",
    items: [
      { slug: "liftera-2", title: "Liftera 2", image: "cards/liftera-2", summary: "Ultrassom microfocado para firmeza e efeito lifting sem cortes." },
      { slug: "radiofrequencia-microagulhada", title: "Radiofrequência microagulhada", image: "cards/radiofrequencia-microagulhada", summary: "Estimula colágeno e melhora textura, poros e cicatrizes." },
      { slug: "luz-intensa-pulsada", title: "Luz intensa pulsada", image: "cards/luz-intensa-pulsada", summary: "Uniformiza o tom da pele, atenua manchas e vasinhos." },
      { slug: "erbium-laser", title: "Erbium laser", image: "cards/erbium-laser", summary: "Renovação da pele para linhas finas, manchas e cicatrizes." },
      { slug: "eletroporacao-exossomos", title: "Eletroporação e exossomos", image: "cards/eletroporacao-exossomos", summary: "Entrega de ativos sem agulhas para regeneração e viço." },
    ],
  },
  {
    id: "faciais",
    eyebrow: "02 · Face",
    title: "Procedimentos faciais",
    intro: "Injetáveis e fios aplicados com técnica individualizada, para resultados naturais e harmônicos.",
    items: [
      { slug: "toxina-botulinica", title: "Toxina antirrugas", image: "cards/toxina-botulinica", summary: "Suaviza rugas de expressão mantendo a naturalidade." },
      { slug: "bioestimulador", title: "Bioestimulador", image: "cards/bioestimulador", summary: "Estimula a produção do próprio colágeno contra a flacidez." },
      { slug: "fios-pdo", title: "Fios de PDO", image: "cards/fios-pdo", summary: "Sustentação e estímulo de colágeno com fios absorvíveis." },
      { slug: "preenchimentos", title: "Preenchimentos", image: "cards/preenchimentos", summary: "Repõe volume e contorno com ácido hialurônico." },
    ],
  },
  {
    id: "corporais",
    eyebrow: "03 · Corpo",
    title: "Procedimentos corporais",
    intro: "Protocolos para contorno, firmeza e qualidade da pele do corpo, sem cirurgia.",
    items: [
      { slug: "abdomen", title: "Abdômen", image: "cards/abdomen", summary: "Firmeza e qualidade da pele com bioestimuladores e tecnologias." },
      { slug: "gluteos", title: "Glúteos", image: "cards/gluteos", summary: "Preenchimento e bioestímulo para contorno, firmeza e projeção.", href: "/preenchimento-de-gluteos/" },
    ],
  },
];

/** "O que deseja melhorar?" — ícones do site original transformados em texto + SVG. */
export const QUEIXAS: { key: string; label: string; icon: string }[] = [
  { key: "flacidez", label: "Flacidez da pele", icon: "flacidez" },
  { key: "queixo", label: "Queixo e contorno", icon: "queixo" },
  { key: "acne", label: "Acne e cicatrizes", icon: "acne" },
  { key: "manchas", label: "Manchas", icon: "manchas" },
  { key: "gordura", label: "Gordura localizada", icon: "gordura" },
  { key: "rugas", label: "Rugas e envelhecimento", icon: "rugas" },
  { key: "emagrecimento", label: "Emagrecimento", icon: "emagrecimento" },
  { key: "gluteos", label: "Contorno dos glúteos", icon: "gluteos" },
];

export const SOBRE_TEXTO = [
  "Meu papel é ajudar a melhorar a autoestima e a qualidade de vida dos pacientes, utilizando tecnologias avançadas para tratar uma série de problemas de pele e aparência. Combinando conhecimento médico e técnicas modernas, consigo oferecer soluções personalizadas para cada necessidade.",
  "Tudo isso é feito de forma segura e eficaz, com foco em proporcionar resultados naturais e duradouros.",
  "A combinação das tecnologias avançadas com um cuidado personalizado garante que cada paciente alcance seus objetivos estéticos e se sinta bem consigo mesmo.",
];

export const FRASE = "Cuidar da beleza não é vaidade, é praticar diariamente o autocuidado, é olhar com carinho para si e entender que o amor próprio está em todos os detalhes.";
