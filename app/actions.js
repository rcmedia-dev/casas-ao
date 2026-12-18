"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ID } from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import { BUCKET_ID, storage } from "../src/lib/appwrite.js";
import {
  addPropertyPhoto,
  countPropertyPhotos,
  createProperty,
  deleteProperty,
  deleteUserAccount,
  getOwnerProperty,
  getRowById,
  getUserByUsernameOrEmail,
  markLeadTreated as marcarLeadDb,
  updateProperty,
  updateUserPassword,
  updateUserProfile,
  updateUserTipo,
  validarImovelParaRevisao,
  verifyUserPassword,
} from "../src/lib/db.js";
import { clearSession, getSessionUser } from "../src/lib/session.js";
import { getProfile } from "../src/lib/painel.js";

function comMensagem(base, msg, tipo = "success") {
  return `${base}?${new URLSearchParams({ msg, tipo }).toString()}`;
}

async function utilizador() {
  const user = await getSessionUser();
  if (!user) redirect(`/entrar?next=${encodeURIComponent("/dashboard")}`);
  return user;
}

export async function tornarAnunciante(formData) {
  const user = await utilizador();
  const profile = await getProfile(user.id);
  // Apenas destinos internos conhecidos: depois de converter, voltar ao
  // formulário de anúncio quando o pedido vem do gate de /anunciar.
  const destino = formData?.get?.("next") === "/anunciar" ? "/anunciar" : "/dashboard";
  if (profile.is_staff) {
    redirect(comMensagem("/dashboard", "As contas de equipa mantêm o perfil de staff.", "info"));
  }
  if (!profile.is_anunciante) {
    await updateUserTipo(user.id, "anunciante");
  }
  revalidatePath("/dashboard");
  revalidatePath("/conta");
  revalidatePath("/anunciar");
  redirect(
    comMensagem(
      destino,
      destino === "/anunciar"
        ? "Conta de anunciante activada! Já pode criar o seu anúncio."
        : "Bem-vindo, anunciante! Já podes criar anúncios."
    )
  );
}

export async function marcarLeadTratado(formData) {
  const user = await utilizador();
  const id = String(formData.get("id") || "");
  if (id) await marcarLeadDb(id, user.id);
  revalidatePath("/dashboard");
  revalidatePath("/anuncios/contactos");
  redirect("/dashboard");
}

export async function acaoAnuncio(formData) {
  const user = await utilizador();
  const id = Number(formData.get("id"));
  const acao = String(formData.get("acao") || "");
  const imovel = await getOwnerProperty(user.id, id);

  if (imovel) {
    // Pausar (spec F01): substitui o antigo "inativo"; backend normaliza.
    if (acao === "inativar" && imovel.estado === "publicado") {
      await updateProperty(id, { estado: "pausado" }, user.id, { autorId: user.id });
      revalidatePath("/anuncios");
      redirect(comMensagem("/anuncios", "Anúncio pausado."));
    }
    if (acao === "ativar") {
      const erros = await validarImovelParaRevisao(id, { contacto: user.telefone }).catch(() => []);
      if (erros.length) {
        redirect(comMensagem("/anuncios", `Não foi possível submeter: ${erros[0]}`, "error"));
      }
      await updateProperty(id, { estado: "em_revisao" }, user.id, { autorId: user.id, bypassTransicao: true });
      revalidatePath("/anuncios");
      redirect(comMensagem("/anuncios", "Anúncio enviado para revisão."));
    }
    if (acao === "duplicar") {
      const original = await getRowById("properties", id);
      await createProperty(
        {
          tipo: original.tipo,
          preco: original.preco,
          titulo: `${original.titulo} (cópia)`,
          local: original.local,
          tipologia: original.tipologia,
          quartos: original.quartos,
          wc: original.wc,
          area: original.area,
          img: original.img,
          destaque: original.destaque,
          estado: "rascunho",
          telefone_contacto: original.telefone_contacto,
          foto_capa: original.foto_capa,
          descricao: original.descricao,
          conservacao: original.conservacao,
          mobiliario: original.mobiliario,
          feature_ids: original.feature_ids,
        },
        user.id
      );
      revalidatePath("/anuncios");
      redirect(comMensagem("/anuncios", "Cópia criada como rascunho."));
    }
    if (acao === "eliminar") {
      await deleteProperty(id, user.id);
      revalidatePath("/anuncios");
      redirect(comMensagem("/anuncios", "Anúncio eliminado."));
    }
  }

  redirect("/anuncios");
}

export async function guardarConta(prevState, formData) {
  const user = await utilizador();
  const username = String(formData.get("username") || "").trim();
  const first_name = String(formData.get("first_name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const telefone = String(formData.get("telefone") || "").trim();

  if (!username) return { erro: "Este campo é obrigatório.", campo: "username" };

  const nomeEmUso = await getUserByUsernameOrEmail(username);
  if (nomeEmUso && nomeEmUso.id !== user.id) {
    return { erro: "Esse nome já está em uso por outra conta.", campo: "username" };
  }

  if (email) {
    const emailEmUso = await getUserByUsernameOrEmail(email);
    if (emailEmUso && emailEmUso.id !== user.id) {
      return { erro: "Esse email já está registado noutra conta.", campo: "email" };
    }
  }

  try {
    await updateUserProfile(user.id, { username, first_name, email, telefone });
  } catch (e) {
    return { erro: e.message };
  }

  revalidatePath("/conta");
  revalidatePath("/dashboard");
  redirect(comMensagem("/conta", "Dados atualizados com sucesso!"));
}

export async function alterarPassword(prevState, formData) {
  const user = await utilizador();
  const atual = String(formData.get("old_password") || "");
  const nova = String(formData.get("new_password1") || "");
  const confirmacao = String(formData.get("new_password2") || "");

  if (!atual || !nova || !confirmacao) return { erro: "Preencha todos os campos." };

  const correta = await verifyUserPassword(user.id, atual);
  if (!correta) {
    return { erro: "A sua palavra-passe atual está incorreta." };
  }
  if (nova !== confirmacao) return { erro: "As duas palavras-passe não coincidem." };
  if (nova.length < 8) {
    return { erro: "Esta palavra-passe é demasiado curta. Deve conter pelo menos 8 caracteres." };
  }

  try {
    await updateUserPassword(user.id, nova);
  } catch (e) {
    return { erro: e.message || "Não foi possível alterar a palavra-passe." };
  }
  redirect(comMensagem("/conta", "Password alterada com sucesso!"));
}

export async function eliminarConta(prevState, formData) {
  const user = await utilizador();
  const password = String(formData.get("password") || "");

  const correta = await verifyUserPassword(user.id, password);
  if (!correta) {
    return { erro: "Password incorreta. A conta não foi eliminada." };
  }

  try {
    await deleteUserAccount(user.id);
  } catch (e) {
    return { erro: e.message };
  }

  await clearSession();
  revalidatePath("/");
  redirect(comMensagem("/", "A tua conta e os teus dados foram eliminados."));
}

async function guardarFicheiro(file, pasta) {
  if (!file || typeof file === "string" || !file.size) return null;
  const match = /\.([a-z0-9]{2,5})$/i.exec(file.name || "");
  let ext = match ? `.${match[1].toLowerCase()}` : ".jpg";
  if (![".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"].includes(ext)) ext = ".jpg";
  const prefixo = String(pasta || "media").replace(/[^a-z0-9]+/gi, "-");
  const filename = `${prefixo}-${randomUUID()}${ext}`;
  const uploaded = await storage().createFile(
    BUCKET_ID,
    ID.unique(),
    InputFile.fromBuffer(Buffer.from(await file.arrayBuffer()), filename)
  );
  return uploaded.$id;
}

function lerCampos(formData) {
  const tipo = formData.get("tipo") === "arrendar" ? "arrendar" : "comprar";
  const tipologiaRaw = String(formData.get("tipologia") || "T1");
  return {
    tipo,
    titulo: String(formData.get("titulo") || "").trim(),
    descricao: String(formData.get("descricao") || ""),
    local: String(formData.get("local") || "").trim(),
    preco: Number(formData.get("preco")) || 0,
    tipologia: /^T[1-6]$/.test(tipologiaRaw) ? tipologiaRaw : "T1",
    quartos: Math.max(0, Number(formData.get("quartos")) || 0),
    wc: Math.max(1, Number(formData.get("wc")) || 1),
    area: Math.max(0, Number(formData.get("area")) || 0),
    telefone_contacto: String(formData.get("telefone_contacto") || "").trim(),
  };
}

function validarCampos(d, isRascunho = false) {
  if (!d.titulo) return "Este campo é obrigatório.";
  if (!d.local) return "Este campo é obrigatório.";
  if (!isRascunho && !(Number(d.preco) > 0)) return "O preço deve ser maior que 0 para submeter.";
  if (!(d.preco >= 0)) return "Introduza um número válido.";
  return null;
}

async function guardarGaleria(imovelId, formData, ordemBase) {
  const ficheiros = formData.getAll("galeria").filter((f) => f && typeof f !== "string" && f.size > 0);
  let n = 0;
  for (const ficheiro of ficheiros) {
    const imagem = await guardarFicheiro(ficheiro, "imoveis-fotos");
    if (!imagem) continue;
    await addPropertyPhoto(imovelId, imagem, ordemBase + n);
    n += 1;
  }
}

export async function criarAnuncio(prevState, formData) {
  const user = await utilizador();
  const profile = await getProfile(user.id);
  if (!profile.is_anunciante) {
    redirect(comMensagem("/anunciar", "Torna-te anunciante para criar anúncios.", "info"));
  }

  const d = lerCampos(formData);
  const erro = validarCampos(d, formData.get("guardar_rascunho") ? true : false);
  if (erro) return { erro };

  const capa = await guardarFicheiro(formData.get("foto_capa"), "imoveis-capa");
  const estado = formData.get("guardar_rascunho") ? "rascunho" : "em_revisao";
  if (estado === "em_revisao") {
    const galeriaInicial = formData.getAll("galeria").filter((f) => f && typeof f !== "string" && f.size > 0).length + (capa ? 1 : 0);
    const { validarSubmissaoImovel } = await import("../src/lib/regras.js");
    const erros = validarSubmissaoImovel(d, { fotos: Math.max(0, galeriaInicial - (capa ? 1 : 0)), temCapa: Boolean(capa), contacto: d.telefone_contacto || user.telefone });
    if (erros.length) return { erro: erros[0] };
  }

  const imovel = await createProperty(
    {
      ...d,
      estado,
      foto_capa: capa,
    },
    user.id
  );

  await guardarGaleria(imovel.numeric_id, formData, 0);

  revalidatePath("/anuncios");
  revalidatePath("/dashboard");
  redirect(comMensagem("/anuncios", "Anúncio submetido! A validação ocorre em menos de 24h."));
}

export async function editarAnuncio(prevState, formData) {
  const user = await utilizador();
  const id = Number(formData.get("id"));
  const atual = await getOwnerProperty(user.id, id);
  if (!atual) return { erro: "Anúncio não encontrado." };

  const d = lerCampos(formData);
  const erro = validarCampos(d);
  if (erro) return { erro };

  let capa = atual.foto_capa;
  if (formData.get("foto_capa-clear")) capa = null;
  const novaCapa = await guardarFicheiro(formData.get("foto_capa"), "imoveis-capa");
  if (novaCapa) capa = novaCapa;

  const estado = atual.estado === "rejeitado" ? "em_revisao" : atual.estado;

  await updateProperty(id, { ...d, foto_capa: capa, estado }, user.id);

  const ordemBase = await countPropertyPhotos(id);
  await guardarGaleria(id, formData, ordemBase);

  revalidatePath("/anuncios");
  revalidatePath("/dashboard");
  redirect(comMensagem("/anuncios", "Anúncio atualizado com sucesso!"));
}
