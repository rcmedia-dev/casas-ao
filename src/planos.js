/* Planos do casas.ao (demo — upgrade guarda plano na conta local) */
import { USER_KEY, CONTAS_KEY } from "./auth.js";

export const PLANOS = [
  {
    id: "gratuito",
    nome: "Gratuito",
    preco: null,
    precoTexto: "0 Kz",
    destaque: false,
    perks: [
      "Publica até 1 anúncio ativo",
      "Contactos por e-mail",
      "Favoritos e pesquisas guardadas",
    ],
  },
  {
    id: "particular",
    nome: "Particular",
    preco: 49000,
    precoTexto: "49 000 Kz/mês",
    destaque: true,
    perks: [
      "Publica até 10 anúncios ativos",
      "Telefone visível nos anúncios",
      "1 anúncio destacado por mês",
      "Estatísticas por anúncio",
    ],
  },
  {
    id: "profissional",
    nome: "Profissional",
    preco: 149000,
    precoTexto: "149 000 Kz/mês",
    destaque: true,
    perks: [
      "Anúncios ilimitados + importação em lote",
      "Equipa com até 5 contas de corretor",
      "3 anúncios destacados por mês",
      "Relatórios mensais em PDF",
    ],
  },
];

export function planoPorId(id) {
  return PLANOS.find((p) => p.id === id) || PLANOS[0];
}

/* Define plano no user atual + no registo de contas */
export function definirPlano(email, planoId) {
  if (typeof window === "undefined") return null;
  const alvo = (email || "").toLowerCase();

  try {
    const user = JSON.parse(window.localStorage.getItem(USER_KEY) || "null");
    if (user && (user.email || "").toLowerCase() === alvo) {
      user.plano = planoId;
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  } catch {
    /* segue */
  }

  try {
    const contas = JSON.parse(window.localStorage.getItem(CONTAS_KEY) || "[]");
    for (const c of contas) if ((c.email || "").toLowerCase() === alvo) c.plano = planoId;
    window.localStorage.setItem(CONTAS_KEY, JSON.stringify(contas));
  } catch {
    /* segue */
  }

  return planoPorId(planoId);
}

/* Faturas demo (determinísticas por plano — faker entra na cobertura do dashboard) */
export function faturasDemo(planoId) {
  if (planoId === "gratuito") return [];
  const base = planoId === "profissional" ? 149000 : 49000;
  const hoje = new Date();
  return [2, 1, 0].map((m) => {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - m, 1);
    return {
      id: `FT2026/${String(hoje.getMonth() + 1 - m + 60).padStart(4, "0")}`,
      data: d.toLocaleDateString("pt-AO", { day: "2-digit", month: "short", year: "numeric" }),
      valor: base,
      estado: "Paga",
    };
  });
}
