"use client";

import { useEffect, useRef, useState } from "react";
import { dataCurta, truncatechars } from "../lib/texto";
import { marcarLeadTratado } from "../../app/actions";

function iniciais(nome = "") {
  return String(nome).trim().split(/\s+/).slice(0, 2).map((parte) => parte[0] || "").join("").toUpperCase() || "?";
}

function horaChat(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })
    : "";
}

function LeadRow({ lead, onOpenChat }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`dashboard-lead-card card ${lead.tratado ? "is-treated" : "is-new"}`}>
      <div className="dashboard-lead-main">
        <span className="dashboard-lead-avatar" aria-hidden="true">{iniciais(lead.nome)}</span>
        <div className="dashboard-lead-identity">
          <h2>
            <button type="button" className="dashboard-lead-name" onClick={() => onOpenChat(lead)}>
              {lead.nome || "Contacto"}
            </button>
            <span className={`dashboard-lead-status ${lead.tratado ? "treated" : "new"}`}>
              {lead.tratado ? "Tratado" : "Novo"}
            </span>
          </h2>
          <p>{lead.email}{lead.telefone ? ` · ${lead.telefone}` : ""}</p>
        </div>
        <div className="dashboard-lead-property">
          <span>Imóvel de interesse</span>
          <strong>{lead.imovel ? truncatechars(lead.imovel.titulo, 50) : "Contacto geral"}</strong>
        </div>
        <time className="dashboard-lead-date">{dataCurta(lead.criado_em)}</time>
        <div className="dashboard-lead-controls">
          <button type="button" className="dashboard-chat-launch" onClick={() => onOpenChat(lead)}>
            <i className="ph ph-chat-circle-text" aria-hidden="true"></i>{lead.tratado ? "Conversa" : "Responder"}
          </button>
          <button
            type="button"
            onClick={() => setOpen((wasOpen) => !wasOpen)}
            className="dashboard-lead-details-toggle"
            aria-expanded={open}
            aria-label={`${open ? "Fechar" : "Ver"} detalhes de ${lead.nome || "contacto"}`}
            title={open ? "Fechar detalhes" : "Ver detalhes"}
          >
            <i className={`ph ph-caret-down ${open ? "is-open" : ""}`} aria-hidden="true"></i>
          </button>
        </div>
      </div>
      {open && (
        <div className="dashboard-lead-details">
          <div>
            <span className="dashboard-lead-message-label">Mensagem recebida</span>
            <p>{lead.mensagem || "Sem mensagem escrita."}</p>
          </div>
          <div className="dashboard-lead-detail-actions">
            {lead.telefone && <a className="btn btn-ghost btn-sm" href={`tel:${lead.telefone}`}><i className="ph ph-phone" aria-hidden="true"></i>Ligar</a>}
            {!lead.tratado && (
              <form action={marcarLeadTratado}>
                <input type="hidden" name="id" value={lead.id} />
                <button type="submit" className="btn btn-ghost btn-sm">Marcar tratado</button>
              </form>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export function LeadChatDialog({ lead, currentUser, peerName, peerSubtitle, onClose }) {
  const dialogRef = useRef(null);
  const threadRef = useRef(null);
  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (lead && !dialog.open) dialog.showModal();
    if (!lead && dialog.open) dialog.close();
  }, [lead]);

  useEffect(() => {
    if (!lead || !currentUser?.email) {
      setMensagens([]);
      setTexto("");
      return;
    }
    const controller = new AbortController();
    const inicial = lead.mensagem
      ? [{ id: `lead-${lead.id}`, sender_id: String(lead.user_id || ""), body: lead.mensagem, created_at: lead.criado_em }]
      : [];
    setMensagens(inicial);
    setCarregando(true);
    setErro("");
    fetch(`/api/anuncios/contactos/${encodeURIComponent(lead.id)}/mensagens`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível carregar a conversa.");
        if (!controller.signal.aborted) setMensagens([...inicial, ...(data.messages || [])]);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setErro(error.message || "Não foi possível carregar a conversa.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregando(false);
      });
    return () => controller.abort();
  }, [lead, currentUser]);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [mensagens.length, carregando]);

  async function enviar(event) {
    event.preventDefault();
    const mensagem = texto.trim();
    if (!mensagem || !lead || enviando) return;
    setEnviando(true);
    setErro("");
    try {
      const response = await fetch(`/api/anuncios/contactos/${encodeURIComponent(lead.id)}/mensagens`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: mensagem }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível enviar a mensagem.");
      setMensagens((atuais) => [...atuais, data.message]);
      setTexto("");
    } catch (error) {
      setErro(error.message || "Não foi possível enviar a mensagem.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="dashboard-chat-dialog"
      aria-labelledby="dashboard-chat-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
    >
      {lead && (
        <div className="dashboard-chat-window">
          <header className="dashboard-chat-header">
            <div className="dashboard-chat-person">
              <span className="dashboard-lead-avatar" aria-hidden="true">{iniciais(lead.nome)}</span>
              <div>
                <h2 id="dashboard-chat-title">{peerName || lead.nome || "Contacto"}</h2>
                <p>{peerSubtitle || lead.email}</p>
              </div>
            </div>
            <button type="button" className="dashboard-chat-close" onClick={onClose} aria-label="Fechar conversa" title="Fechar conversa">
              <i className="ph ph-x" aria-hidden="true"></i>
            </button>
          </header>
          <div className="dashboard-chat-context">
            <i className="ph ph-house-line" aria-hidden="true"></i>
            <span>Sobre:</span>
            <strong>{lead.imovel ? lead.imovel.titulo : "Contacto geral"}</strong>
          </div>
          <div className="dashboard-chat-messages" role="log" aria-live="polite" aria-relevant="additions" ref={threadRef}>
            {carregando && <p className="dashboard-chat-empty">A carregar conversa…</p>}
            {!carregando && mensagens.length === 0 && !erro && <p className="dashboard-chat-empty">Ainda não há mensagens nesta conversa.</p>}
            {mensagens.map((mensagem, index) => {
              const doUtilizador = String(mensagem.sender_id || "") === String(currentUser.id);
              return (
                <article key={`${mensagem.id}-${index}`} className={`dashboard-chat-message ${doUtilizador ? "outgoing" : "incoming"}`}>
                  <p>{mensagem.body}</p>
                  <time>{horaChat(mensagem.created_at)}</time>
                </article>
              );
            })}
          </div>
          <form className="dashboard-chat-compose" onSubmit={enviar}>
            {erro && <p className="dashboard-chat-error" role="alert">{erro}</p>}
            <label className="sr-only" htmlFor="dashboard-chat-reply">Escreva uma resposta</label>
            <textarea
              id="dashboard-chat-reply"
              rows="1"
              value={texto}
              onChange={(event) => setTexto(event.target.value)}
              placeholder="Escreva uma resposta…"
              maxLength={4000}
              disabled={enviando}
              required
            />
            <button className="dashboard-chat-send" type="submit" aria-label="Enviar mensagem" title="Enviar mensagem" disabled={!texto.trim() || enviando}>
              <i className={`ph ${enviando ? "ph-spinner-gap" : "ph-paper-plane-right"}`} aria-hidden="true"></i>
            </button>
          </form>
        </div>
      )}
    </dialog>
  );
}

export default function LeadContactosList({ leads, anunciante }) {
  const [leadAtivo, setLeadAtivo] = useState(null);
  return (
    <>
      <div className="dashboard-lead-list">
        {leads.map((lead) => (
          <LeadRow key={lead.id} lead={lead} onOpenChat={setLeadAtivo} />
        ))}
      </div>
      <LeadChatDialog
        lead={leadAtivo}
        currentUser={anunciante}
        peerName={leadAtivo?.nome}
        peerSubtitle={leadAtivo?.email}
        onClose={() => setLeadAtivo(null)}
      />
    </>
  );
}
