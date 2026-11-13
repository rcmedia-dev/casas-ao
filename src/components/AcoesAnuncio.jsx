"use client";

import { useState } from "react";
import { acaoAnuncio } from "../../app/actions";

export default function AcoesAnuncio({ p }) {
  const [confirmar, setConfirmar] = useState(false);

  return (
    <div className="dashboard-announcement-actions">
      {p.estado === "inativo" || p.estado === "rascunho" || p.estado === "rejeitado" ? (
        <form action={acaoAnuncio}>
          <input type="hidden" name="id" value={p.numeric_id || p.id} />
          <input type="hidden" name="acao" value="ativar" />
          <button
            type="submit"
            className="dashboard-announcement-action"
            title="Enviar para revisão"
            aria-label={`Enviar ${p.titulo} para revisão`}
          >
            <i className="ph ph-arrow-counter-clockwise" aria-hidden="true"></i>
          </button>
        </form>
      ) : p.estado === "publicado" ? (
        <form action={acaoAnuncio}>
          <input type="hidden" name="id" value={p.numeric_id || p.id} />
          <input type="hidden" name="acao" value="inativar" />
          <button type="submit" className="dashboard-announcement-action" title="Inativar" aria-label={`Inativar ${p.titulo}`}>
            <i className="ph ph-pause" aria-hidden="true"></i>
          </button>
        </form>
      ) : null}

      <form action={acaoAnuncio}>
        <input type="hidden" name="id" value={p.numeric_id || p.id} />
        <input type="hidden" name="acao" value="duplicar" />
        <button type="submit" className="dashboard-announcement-action" title="Duplicar" aria-label={`Duplicar ${p.titulo}`}>
          <i className="ph ph-copy" aria-hidden="true"></i>
        </button>
      </form>

      <a
        href={`/anuncio/${p.numeric_id || p.id}/editar`}
        className="dashboard-announcement-action"
        title="Editar"
        aria-label={`Editar ${p.titulo}`}
      >
        <i className="ph ph-pencil-simple" aria-hidden="true"></i>
      </a>

      <form action={acaoAnuncio} className="flex items-center">
        <input type="hidden" name="id" value={p.numeric_id || p.id} />
        <input type="hidden" name="acao" value="eliminar" />
        {!confirmar ? (
          <button
            type="button"
            onClick={() => setConfirmar(true)}
            className="dashboard-announcement-action is-danger"
            title="Eliminar"
            aria-label={`Eliminar ${p.titulo}`}
          >
            <i className="ph ph-trash" aria-hidden="true"></i>
          </button>
        ) : (
          <span className="dashboard-announcement-confirm">
            <button type="submit" aria-label={`Confirmar eliminação de ${p.titulo}`}>Eliminar</button>
            <button type="button" onClick={() => setConfirmar(false)} aria-label="Cancelar eliminação">Cancelar</button>
          </span>
        )}
      </form>
    </div>
  );
}
