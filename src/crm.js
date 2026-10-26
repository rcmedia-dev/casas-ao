/* CRM de conversas — estado de assistente de vendas por thread (localStorage). */
const KEY = "ca-crm";

const VAZIO = () => ({
  temp: "morno",
  fase: 0,
  resumo: [],
  prox: null,
  tags: [],
  perfil: { procura: "", orcamento: "", bairros: [] },
});

function todas() {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}

export function lerCrm(threadId) {
  const d = todas()[threadId] || VAZIO();
  return { ...VAZIO(), ...d, perfil: { ...VAZIO().perfil, ...(d.perfil || {}) } };
}

export function guardarCrm(threadId, dado) {
  const all = todas();
  all[threadId] = dado;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
}
