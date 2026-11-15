export type Risk = 'low' | 'medium' | 'high' | 'emergency';
export const RISK_ORDER: Risk[] = ['low', 'medium', 'high', 'emergency'];
export const maxRisk = (a: Risk, b: Risk): Risk =>
  RISK_ORDER.indexOf(a) >= RISK_ORDER.indexOf(b) ? a : b;

const EMERGENCY = /cheiro de g[aá]s|vazamento de g[aá]s|vazando g[aá]s|g[aá]s vazando|fuma[cç]a|choque el[eé]trico|levei um choque|curto[- ]circuito|inc[eê]ndio|pegando fogo/i;
const HIGH = /fia[cç][aã]o|disjuntor|quadro de (luz|for[cç]a|distribui)|el[eé]tric|g[aá]s\b|botij[aã]o|viga|laje|estrutura|rachadura grande|mistur\w+.*(cloro|am[oô]nia|[aá]gua sanit[aá]ria)/i;
const MEDIUM = /furadeira|escada|tinta|solvente|[aá]cido|soda c[aá]ustica|cloro|[aá]gua sanit[aá]ria|desentupidor|produto qu[ií]mico/i;

/** Classificação por regras (primeira barreira). O risco do guia citado também conta depois. */
export function classifyRisk(text: string): Risk {
  if (EMERGENCY.test(text)) return 'emergency';
  if (HIGH.test(text)) return 'high';
  if (MEDIUM.test(text)) return 'medium';
  return 'low';
}
