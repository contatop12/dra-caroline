/**
 * Conteúdo da landing page "Preenchimento de Glúteos".
 * Linguagem alinhada às regras de publicidade médica (CFM): informativa, sem promessa de resultado,
 * sem antes/depois e com identificação da médica responsável (CRM/RQE).
 */
export interface Faq { q: string; a: string }

export const LP = {
  path: "/preenchimento-de-gluteos/",
  /** Página de obrigado (noindex): recebe quem envia o formulário e leva ao WhatsApp. */
  thanks: "/preenchimento-de-gluteos/obrigado/",
  title: "Preenchimento de Glúteos em São Paulo",
  seoTitle: "Preenchimento de Glúteos em São Paulo | Dra. Caroline Mourão, Dermatologista",
  description:
    "Preenchimento de glúteos sem cirurgia em São Paulo com a dermatologista Dra. Caroline Mourão: bioestimulador e ácido hialurônico para contorno e firmeza.",
  updated: "2026-12-10",
};

/** Resposta direta (answer capsule) — usada no topo da página, no JSON-LD e no llms.txt. */
export const RESUMO =
  "O preenchimento de glúteos é um procedimento injetável, feito em consultório com anestesia local, que utiliza substâncias reabsorvíveis (principalmente bioestimuladores de colágeno e, em pontos específicos, ácido hialurônico) para melhorar contorno, firmeza, projeção e a qualidade da pele da região, sem cortes e sem cirurgia.";

export const FATOS: { label: string; value: string; note: string }[] = [
  { label: "Duração da sessão", value: "40 a 60 min", note: "em consultório" },
  { label: "Anestesia", value: "Local", note: "com cânulas de ponta romba" },
  { label: "Retorno à rotina", value: "No mesmo dia", note: "atividades leves" },
  { label: "Resultado", value: "Progressivo", note: "mais evidente entre 60 e 90 dias" },
  { label: "Durabilidade", value: "12 a 24 meses", note: "varia conforme substância e organismo" },
];

export const BENEFICIOS = [
  "Sem cortes",
  "Sem cirurgia",
  "Anestesia local",
  "Resultado natural e progressivo",
  "Estímulo do seu próprio colágeno",
  "Plano individualizado",
  "Dermatologista com título SBD",
  "Cerqueira César · São Paulo",
];

/** Bloco PAS — dores reais do público. */
export const DORES: { title: string; text: string }[] = [
  { title: "Flacidez que o treino não resolve", text: "Mesmo com academia e alimentação em dia, a pele perde sustentação com o tempo, e o músculo sozinho não devolve a firmeza." },
  { title: "Perda de volume e projeção", text: "Emagrecimento, gestação e o próprio envelhecimento reduzem gordura e colágeno, deixando a região mais plana." },
  { title: "Depressão lateral do quadril", text: "O afundamento na lateral (o chamado “hip dip”) quebra a curva entre cintura, quadril e coxa." },
  { title: "Celulite e irregularidades", text: "Ondulações e aspecto de “casca de laranja” que pioram com a flacidez e incomodam no biquíni." },
  { title: "Assimetrias", text: "Diferenças de volume ou de contorno entre um lado e outro que chamam atenção na roupa." },
];

/** Mapa interativo de áreas (hotspots do SVG). */
export const AREAS: { id: string; x: number; y: number; title: string; text: string }[] = [
  { id: "projecao", x: 112, y: 196, title: "Projeção e volume", text: "Bioestimulador aplicado em planos profundos para dar mais projeção e sustentação à região superior e central dos glúteos." },
  { id: "lateral", x: 236, y: 184, title: "Depressão lateral (hip dip)", text: "Ácido hialurônico ou bioestimulador para suavizar o afundamento lateral e deixar mais contínua a transição entre cintura, quadril e coxa." },
  { id: "firmeza", x: 188, y: 236, title: "Firmeza e flacidez", text: "Bioestimulador em diluição específica para estimular colágeno, melhorando sustentação e a qualidade da pele." },
  { id: "celulite", x: 96, y: 258, title: "Celulite e textura", text: "Protocolos com bioestimulador e, quando indicado, tecnologias da clínica para atenuar ondulações e uniformizar a pele." },
];

export const TECNICAS: { id: string; tag: string; title: string; text: string; bullets: string[] }[] = [
  {
    id: "bioestimulador",
    tag: "Principal",
    title: "Bioestimulador de colágeno",
    text: "Substâncias reabsorvíveis (como ácido polilático ou hidroxiapatita de cálcio) que estimulam o organismo a produzir colágeno novo. É a base do preenchimento de glúteos na dermatologia: devolve firmeza, sustentação e melhora o contorno de forma gradual e natural.",
    bullets: ["Resultado progressivo, a partir de 30 dias", "Geralmente de 2 a 4 sessões, com intervalo de 30 a 45 dias", "Efeito que costuma durar de 18 a 24 meses"],
  },
  {
    id: "acido-hialuronico",
    tag: "Pontual",
    title: "Ácido hialurônico",
    text: "Gel reabsorvível usado em pontos estratégicos para correções localizadas de volume, como a depressão lateral do quadril ou pequenas assimetrias, com efeito imediato.",
    bullets: ["Efeito visível logo após a aplicação", "Indicado para correções localizadas", "Absorvido gradualmente pelo organismo"],
  },
  {
    id: "combinado",
    tag: "Sinergia",
    title: "Protocolos combinados",
    text: "Quando há flacidez importante ou celulite, o bioestímulo pode ser associado às tecnologias da clínica, como radiofrequência e ultrassom microfocado, para potencializar firmeza e textura.",
    bullets: ["Plano montado na avaliação", "Tecnologias de última geração", "Foco em qualidade de pele e contorno"],
  },
];

export const INDICADO = [
  "Quem deseja mais firmeza, contorno e projeção sem cirurgia",
  "Flacidez após emagrecimento, gestação ou com o passar dos anos",
  "Depressão lateral do quadril (hip dip) e pequenas assimetrias",
  "Melhora da qualidade da pele e do aspecto da celulite",
  "Quem busca resultado natural, proporcional ao próprio corpo",
];

export const CONTRAINDICADO = [
  "Gestantes e lactantes",
  "Infecção, ferida ou inflamação ativa na região",
  "Doenças autoimunes ou distúrbios de coagulação não controlados",
  "Alergia conhecida a algum componente do produto",
  "Expectativa de grande aumento de volume: nesses casos, a avaliação discute alternativas",
];

export const ETAPAS: { title: string; text: string }[] = [
  { title: "Avaliação com a dermatologista", text: "Conversa sobre seus objetivos, histórico de saúde e análise do contorno, da flacidez e da qualidade da pele. É aqui que se define se o procedimento é indicado para você." },
  { title: "Plano personalizado", text: "Escolha da substância, da quantidade, das áreas e do número de sessões, com orientação clara sobre o que esperar de cada etapa." },
  { title: "Aplicação em consultório", text: "Higienização rigorosa, anestesia local e aplicação com cânulas de ponta romba. A sessão leva, em média, de 40 a 60 minutos." },
  { title: "Acompanhamento", text: "Orientações de cuidados e massagem (no caso do bioestimulador), retorno programado e reavaliação para as próximas sessões." },
];

/** Linha do tempo do resultado (slider interativo). */
export const LINHA_DO_TEMPO: { when: string; title: string; text: string }[] = [
  { when: "Dia 0", title: "Aplicação", text: "Você sai do consultório caminhando e retoma atividades leves no mesmo dia. Pode haver inchaço e sensibilidade local." },
  { when: "Primeira semana", title: "Adaptação", text: "Inchaço e possíveis roxos diminuem. No bioestimulador, o volume inicial do líquido de diluição é absorvido, o que é esperado." },
  { when: "30 dias", title: "Estímulo do colágeno", text: "O organismo começa a formar colágeno novo. É o momento da reavaliação e, se indicada, da próxima sessão." },
  { when: "60 a 90 dias", title: "Contorno mais definido", text: "Firmeza, sustentação e projeção ficam mais evidentes, de forma gradual e natural." },
  { when: "18 a 24 meses", title: "Manutenção", text: "O efeito do bioestimulador costuma durar até dois anos. Sessões de manutenção ajudam a preservar o resultado." },
];

export const COMPARATIVO: { item: string; preenchimento: string; cirurgia: string }[] = [
  { item: "Cortes e cicatrizes", preenchimento: "Não há", cirurgia: "Sim" },
  { item: "Anestesia", preenchimento: "Local", cirurgia: "Geral ou raquidiana" },
  { item: "Onde é feito", preenchimento: "Consultório", cirurgia: "Centro cirúrgico" },
  { item: "Volta à rotina", preenchimento: "No mesmo dia", cirurgia: "Após semanas de recuperação" },
  { item: "Tipo de resultado", preenchimento: "Contorno, firmeza e projeção naturais, progressivos", cirurgia: "Maior ganho de volume, imediato" },
  { item: "Material", preenchimento: "Substâncias reabsorvíveis", cirurgia: "Prótese de silicone ou enxerto de gordura" },
];

export const DIFERENCIAIS: { title: string; text: string }[] = [
  { title: "Dermatologista especialista", text: "Título de especialista pela Sociedade Brasileira de Dermatologia e pós-graduação em Cosmiatria pela Faculdade de Medicina da USP." },
  { title: "Experiência em injetáveis", text: "Speaker Evopharma em procedimentos injetáveis, laser e fios de PDO, com atualização constante em técnica e segurança." },
  { title: "Plano feito para o seu corpo", text: "Nada de protocolo pronto: substância, quantidade e número de sessões são definidos na avaliação, respeitando a sua proporção." },
  { title: "Estrutura completa", text: "Clínica médica em Cerqueira César, São Paulo, com localização privilegiada, ambiente sofisticado e tecnologias de última geração." },
];

export const FAQ: Faq[] = [
  { q: "O que é o preenchimento de glúteos?", a: "É um procedimento injetável, feito em consultório com anestesia local, que usa substâncias reabsorvíveis (principalmente bioestimuladores de colágeno e, em pontos específicos, ácido hialurônico) para melhorar contorno, firmeza, projeção e a qualidade da pele dos glúteos, sem cortes e sem cirurgia." },
  { q: "Preenchimento de glúteos dói?", a: "O desconforto costuma ser leve. A aplicação é feita com anestesia local e cânulas de ponta romba, o que deixa o procedimento mais confortável. Nos dias seguintes pode haver sensibilidade e inchaço passageiros." },
  { q: "Quanto tempo dura o resultado?", a: "Depende da substância e do organismo de cada pessoa. O efeito do bioestimulador de colágeno costuma durar de 18 a 24 meses; o ácido hialurônico é absorvido gradualmente ao longo dos meses. Sessões de manutenção ajudam a preservar o resultado." },
  { q: "Em quanto tempo vejo o resultado?", a: "Com ácido hialurônico, a mudança é visível logo após a aplicação. Com bioestimulador, o resultado é progressivo: começa a aparecer a partir de 30 dias e fica mais evidente entre 60 e 90 dias, conforme o colágeno novo é formado." },
  { q: "Quantas sessões são necessárias?", a: "Para bioestimulador nos glúteos, geralmente são indicadas de 2 a 4 sessões, com intervalo de 30 a 45 dias. O número exato é definido na avaliação, de acordo com a flacidez, o contorno desejado e a resposta do seu organismo." },
  { q: "Vocês usam PMMA?", a: "Não. O PMMA (polimetilmetacrilato) é uma substância permanente associada a complicações graves quando usada para dar volume ao corpo. Na clínica, o preenchimento de glúteos é feito apenas com substâncias reabsorvíveis e regularizadas pela Anvisa." },
  { q: "Posso treinar depois do procedimento?", a: "Atividades leves podem ser retomadas no mesmo dia. Exercícios intensos, especialmente de membros inferiores, costumam ser liberados após alguns dias, conforme a orientação médica individual." },
  { q: "Quais são os cuidados depois da aplicação?", a: "No caso do bioestimulador, a massagem orientada nos dias seguintes é essencial para um resultado uniforme. Também é comum evitar calor excessivo e exercícios intensos nos primeiros dias. Todas as orientações são passadas por escrito no consultório." },
  { q: "O preenchimento substitui a prótese de glúteos?", a: "Não. O preenchimento melhora contorno, firmeza e projeção de forma natural, mas não entrega o mesmo ganho de volume de uma cirurgia. Se o objetivo for um aumento expressivo, isso é conversado com honestidade na avaliação." },
  { q: "Quem não pode fazer?", a: "Gestantes e lactantes, pessoas com infecção ou inflamação ativa na região, doenças autoimunes ou distúrbios de coagulação não controlados e quem tem alergia a algum componente do produto. A avaliação médica confirma a indicação." },
  { q: "Quanto custa o preenchimento de glúteos?", a: "O valor depende da substância indicada, da quantidade necessária e do número de sessões. Por isso, é definido após a avaliação com a dermatologista. Para agendar, preencha o formulário de avaliação nesta página." },
  { q: "Onde fica a clínica?", a: "A Clínica Médica Caroline Mourão fica na Rua Cristiano Viana, 328, sala 1012, em Cerqueira César, São Paulo, SP. O atendimento é de segunda a sexta, das 9h às 20h, com horário agendado." },
];

/**
 * Formulário de avaliação (3 etapas, com perguntas condicionais).
 * Os valores viram a mensagem pronta do WhatsApp na página de obrigado e o payload de /api/lead.
 */
export const FORM = {
  objetivos: [
    "Mais projeção e volume",
    "Mais firmeza, menos flacidez",
    "Melhorar celulite e textura",
    "Contorno e simetria",
    "Ainda não sei, quero orientação",
  ],
  inicio: ["O quanto antes", "Nos próximos 30 dias", "Só estou pesquisando"],
  procedimentos: ["Bioestimulador de colágeno", "Ácido hialurônico", "PMMA", "Cirurgia ou prótese", "Não sei informar"],
  tempo: ["Menos de 6 meses", "Entre 6 meses e 1 ano", "Mais de 1 ano"],
  periodos: ["Manhã", "Tarde", "Noite", "Qualquer horário"],
};
