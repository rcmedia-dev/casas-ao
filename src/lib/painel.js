import { redirect } from "next/navigation";
import {
  getFavoriteProperties,
  listVisitasDoUtilizador,
  listSavedSearches,
  getOwnerProperties,
  getOwnerProperty,
  getPropertyPhotos,
  getReceivedLeads,
  getSentLeads,
  getUserById,
  getUserCounts,
} from "./db.js";
import { getSessionUser } from "./session.js";
import { normalizarPapel, PAPEIS_STAFF } from "./regras.js";

export const TIPO_LABEL = {
  comprador: "Comprador / Arrendador",
  anunciante: "Anunciante",
};

export const PAPEL_LABEL = {
  administrador: "Administrador",
  moderador: "Moderador",
  gestor_comercial: "Gestor Comercial",
  suporte: "Suporte",
};

export const ESTADO_LABEL = {
  rascunho: "Rascunho",
  em_revisao: "Em revisão",
  publicado: "Publicado",
  rejeitado: "Rejeitado",
  inativo: "Inativo",
};

const ESTADOS_VALIDOS = Object.keys(ESTADO_LABEL);

export async function utilizadorOuEntrar(nextPath) {
  const user = await getSessionUser();
  if (!user) redirect(`/entrar?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function getProfile(userId) {
  const user = await getUserById(userId);
  const tipo = user?.tipo || "comprador";
  // O papel (staff) tem prioridade sobre o tipo comprador/anunciante:
  // administradores/moderadores veem a sidebar de admin, não a de comprador.
  const papel = normalizarPapel(user);
  const is_admin = papel === "administrador";
  const is_staff = PAPEIS_STAFF.includes(papel);
  return {
    ...(user || {}),
    user_id: user?.id || String(userId),
    tipo,
    papel,
    is_admin,
    is_staff,
    telefone: user?.telefone || "",
    get_tipo_display: is_staff ? PAPEL_LABEL[papel] || "Administrador" : TIPO_LABEL[tipo] || TIPO_LABEL.comprador,
    is_anunciante: tipo === "anunciante",
  };
}

export async function getResumoContadores(userId) {
  return getUserCounts(userId);
}

function comEstado(p) {
  return { ...p, get_estado_display: ESTADO_LABEL[p.estado] || p.estado };
}

export async function listAnunciosDo(userId, estado = "") {
  const imoveis = await getOwnerProperties(userId, ESTADOS_VALIDOS.includes(estado) ? estado : "");
  return imoveis.map(comEstado);
}

export async function getAnuncioDo(userId, id) {
  const imovel = await getOwnerProperty(userId, id);
  return imovel ? comEstado(imovel) : null;
}

export async function getGaleria(imovelId) {
  return getPropertyPhotos(imovelId);
}

function mapLead(row) {
  return {
    id: row.id,
    user_id: row.user_id || "",
    nome: row.nome,
    email: row.email,
    telefone: row.telefone || "",
    mensagem: row.mensagem || "",
    origem: row.origem,
    criado_em: row.criado_em,
    tratado: Boolean(row.tratado),
    imovel: row.imovel || null,
  };
}

export async function listLeadsRecebidos(userId, filtro = "") {
  return (await getReceivedLeads(userId, filtro)).map(mapLead);
}

export async function listLeadsEnviados(userId, filtro = "") {
  return (await getSentLeads(userId, filtro)).map(mapLead);
}

export async function listFavoritos(userId, limit) {
  const imoveis = await getFavoriteProperties(userId, limit);
  return imoveis.map((imovel) => ({ imovel }));
}

export async function getDashboardDados(userId) {
  const profile = await getProfile(userId);
  const contadores = await getResumoContadores(userId);

  if (profile.is_anunciante) {
    const imoveis = await listAnunciosDo(userId);
    const publicados = imoveis.filter((p) => p.estado === "publicado");
    const leads = await listLeadsRecebidos(userId);
    const recentes = imoveis.slice(0, 4);
    const somaViews = publicados.reduce((s, p) => s + p.views_count, 0);
    const totalViews = somaViews || 1;
    const barraMax = Math.max(0, ...recentes.map((p) => p.views_count)) || 1;
    const stats = {
      publicados: publicados.length,
      em_revisao: imoveis.filter((p) => p.estado === "em_revisao").length,
      total_views: somaViews,
      fav_total: imoveis.reduce((s, p) => s + (p.favoritos_count || 0), 0),
      leads_novos: leads.filter((l) => !l.tratado).length,
    };
    const recentesRows = recentes.map((p) => ({
      p,
      pct_views: Math.round((p.views_count * 100) / totalViews),
      pct_bar: Math.round((p.views_count * 100) / barraMax),
    }));
    return {
      profile,
      contadores,
      anunciante: true,
      stats,
      recentesRows,
      leads: leads.slice(0, 4),
    };
  }

  const favoritos = await listFavoritos(userId, 4);
  const todosLeads = await listLeadsEnviados(userId);
  const leads = todosLeads.slice(0, 4);
  return {
    profile,
    contadores,
    anunciante: false,
    favoritos,
    leads,
    pedidos: {
      respondidos: todosLeads.filter((l) => l.tratado).length,
      aguardando: todosLeads.filter((l) => !l.tratado).length,
    },
  };
}

export async function getEstatisticas(userId) {
  const imoveis = (await listAnunciosDo(userId)).sort(
    (a, b) => b.views_count - a.views_count || String(b.criado_em).localeCompare(String(a.criado_em))
  );
  const publicados = imoveis.filter((p) => p.estado === "publicado");
  const linhas = imoveis.map((im) => {
    const conv = im.views_count ? Math.round((im.leads_count / im.views_count) * 1000) / 10 : 0;
    return { im, favs: im.favoritos_count, contactos: im.leads_count, conv };
  });
  return {
    linhas,
    total_views: publicados.reduce((s, p) => s + p.views_count, 0),
    total_favs: imoveis.reduce((s, p) => s + (p.favoritos_count || 0), 0),
    total_contactos: imoveis.reduce((s, p) => s + (p.leads_count || 0), 0),
  };
}

export async function listVisitasDoUtilizadorSeguro(userId) {
  const visitas = await listVisitasDoUtilizador(userId);
  return visitas.map((v) => ({
    id: v.$id || v.id,
    imovel_id: v.imovel_id,
    agente_id: v.agente_id || "",
    inicio: v.inicio,
    fim: v.fim,
    estado: v.estado || "pedido",
    nota: v.nota || "",
    comoComprador: String(v.comprador_id || "") === String(userId),
  }));
}

export async function listPesquisasDoUtilizador(userId) {
  const pesquisas = await listSavedSearches(userId);
  return pesquisas.map((p) => ({
    id: p.id || p.$id,
    filtros: p.filtros || {},
    canal: p.canal || "email",
    frequencia: p.frequencia || "diaria",
    ativo: Boolean(p.ativo),
    criado_em: p.criado_em || "",
  }));
}
