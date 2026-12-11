/** Dados institucionais — fonte única para páginas, JSON-LD, llms.txt e rodapé (NAP consistente). */
export const SITE = {
  name: "Dra. Caroline Mourão | Dermatologista",
  brand: "Dra. Caroline Mourão",
  clinic: "Clínica Médica Caroline Mourão",
  url: "https://carolinemourao.com.br",
  description:
    "Clínica de dermatologia da Dra. Caroline Mourão em Cerqueira César, São Paulo: tratamentos faciais e corporais personalizados com tecnologias de última geração, focados na beleza natural e no envelhecimento saudável.",
  doctor: {
    name: "Dra. Caroline Mourão",
    role: "Médica dermatologista",
    crm: [
      { label: "CRM/SP 134.800", rqe: "RQE 40.444", state: "SP" },
      { label: "CRM/MS 8556", rqe: "RQE 4827", state: "MS" },
    ],
    credentials: [
      "Título de especialista em Dermatologia pela Sociedade Brasileira de Dermatologia (SBD)",
      "Pós-graduação em Cosmiatria pela Faculdade de Medicina da USP",
      "Speaker Evopharma em procedimentos injetáveis, laser e aplicação de fios de PDO",
    ],
  },
  whatsapp: "5511960436698",
  phoneDisplay: "(11) 96043-6698",
  phoneE164: "+5511960436698",
  instagram: "https://www.instagram.com/dracarolinemouraodermato/",
  instagramHandle: "@dracarolinemouraodermato",
  address: {
    street: "Rua Cristiano Viana, 328, Sala 1012",
    district: "Cerqueira César",
    city: "São Paulo",
    region: "SP",
    country: "BR",
    full: "Rua Cristiano Viana, 328, Sala 1012, Cerqueira César, São Paulo, SP",
  },
  hours: { label: "Segunda a sexta, das 9h às 20h", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "20:00" },
  mapsQuery: "Rua Cristiano Viana, 328, Cerqueira César, São Paulo - SP",
  credit: { label: "P12 Digital", url: "https://p12digital.com.br/" },
} as const;

export const waLink = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

export const WA = {
  home: waLink("Olá! Vim do site e gostaria de agendar uma consulta com a Dra. Caroline Mourão."),
  gluteos: waLink("Olá! Vim pelo site e gostaria de agendar uma avaliação para preenchimento de glúteos."),
  gluteosDuvida: waLink("Olá! Vim pela página de preenchimento de glúteos e tenho uma dúvida."),
};

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapsQuery)}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(SITE.mapsQuery)}&output=embed`;

export const NAV = [
  { href: "/#especialidades", label: "Especialidades" },
  { href: "/preenchimento-de-gluteos/", label: "Preenchimento de glúteos" },
  { href: "/#dra-caroline", label: "A Dra. Caroline" },
  { href: "/#clinica", label: "A clínica" },
  { href: "/#contato", label: "Contato" },
];

/**
 * ID do contêiner do Google Tag Manager (ex.: "GTM-XXXXXXX"). FONTE ÚNICA: layout, CSP e aviso de cookies leem daqui.
 * Vazio = nada carrega (nem o GTM, nem o aviso de cookies). Preencher quando o contêiner estiver criado.
 */
export const GTM_ID = "GTM-PJVK5974";
