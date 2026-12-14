/* Cliente HTTP mínimo para as APIs internas (visitas/pesquisas/notificações).
   Lança Error com a mensagem do servidor quando a resposta não é OK. */

export async function apiFetch(path, { method = "GET", body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const erro = new Error(data?.error || data?.mensagem || `Erro ${res.status}`);
    erro.status = res.status;
    erro.dados = data;
    throw erro;
  }
  return data;
}

/* Slot sugerido (string legível) → janela real [inicio, fim) em ISO.
   Mantém a mesma regra visual de src/visitas.js: próximas janelas úteis. */
export function janelasDeVisita(quantidade = 3) {
  const base = new Date();
  const janelas = [];
  for (let d = 1; d <= 7 && janelas.length < quantidade; d++) {
    const data = new Date(base);
    data.setDate(base.getDate() + d);
    const dow = data.getDay();
    if (dow === 0) continue;
    const hora = dow === 6 ? 10 : d % 2 ? 9.5 : 15;
    const inicio = new Date(data);
    inicio.setHours(Math.floor(hora), hora % 1 ? 30 : 0, 0, 0);
    const fim = new Date(inicio.getTime() + 60 * 60 * 1000);
    const rotulo = `${inicio.toLocaleDateString("pt-AO", { weekday: "short", day: "2-digit", month: "short" })} · ${String(inicio.getHours()).padStart(2, "0")}:${String(inicio.getMinutes()).padStart(2, "0")}`;
    janelas.push({ rotulo, inicio: inicio.toISOString(), fim: fim.toISOString() });
  }
  return janelas;
}
