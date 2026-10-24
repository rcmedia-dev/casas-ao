/* Agendamento de visitas (via localStorage — demo) */
import { fakerPT_PT as faker } from "@faker-js/faker";

export const VISITAS_KEY = "casas-visitas";

export function idVisita() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return "vis_" + crypto.randomUUID().slice(0, 8);
  }
  return "vis_" + Math.random().toString(36).slice(2, 10);
}

/* Slots propostos: próximas 3 janelas úteis (manhã/tarde/sabado manhã) */
export function slotsSugeridos() {
  const base = new Date();
  const slots = [];
  for (let d = 1; d <= 6 && slots.length < 3; d++) {
    const data = new Date(base);
    data.setDate(base.getDate() + d);
    const dow = data.getDay();
    if (dow === 0) continue;
    const hora = dow === 6 ? "10:00" : d % 2 ? "09:30" : "15:00";
    data.setHours(0, 0, 0, 0);
    slots.push(`${data.toLocaleDateString("pt-AO", { weekday: "short", day: "2-digit", month: "short" })} · ${hora}`);
  }
  return slots;
}

export function readVisitas() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(VISITAS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function escrever(todas) {
  window.localStorage.setItem(VISITAS_KEY, JSON.stringify(todas));
}

export function visitasDe(email) {
  const alvo = (email || "").toLowerCase();
  return readVisitas().filter(
    (v) => v.compradorEmail?.toLowerCase() === alvo || v.anuncianteEmail?.toLowerCase() === alvo
  );
}

export function pedirVisita({ imovel, comprador, anuncianteEmail, slot }) {
  if (typeof window === "undefined") return null;
  const vis = {
    id: idVisita(),
    imovel,
    compradorEmail: comprador.email,
    compradorNome: comprador.nome || "Comprador",
    anuncianteEmail,
    slot: String(slot || ""),
    estado: "pedida",
    pedidoEm: Date.now(),
  };
  escrever([...readVisitas(), vis]);
  return vis;
}

export function mudarEstadoVisita(id, estado) {
  if (typeof window === "undefined") return;
  const todas = readVisitas();
  const vis = todas.find((v) => v.id === id);
  if (vis) {
    vis.estado = estado;
    escrever(todas);
  }
}

/* Visita demo que "chega" de outro comprador (faker) — decorada com dados fake */
export function seedVisitaDemo(anuncianteEmail, imovelDemo) {
  if (typeof window === "undefined") return null;
  return pedirVisita({
    imovel: imovelDemo,
    comprador: {
      email: faker.internet.email().toLowerCase(),
      nome: faker.person.fullName(),
    },
    anuncianteEmail,
    slot: slotsSugeridos()[0],
  });
}

/* reservado: slot livre (determinístico para o anunciante escolher) */
export function slotFakeVisita() {
  return slotsSugeridos()[1];
}
