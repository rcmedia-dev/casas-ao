"use client";

import { useActionState, useState } from "react";
import { eliminarConta } from "../../app/actions";

export default function ContaEliminarForm() {
  const [confirmar, setConfirmar] = useState(false);
  const [estado, formAction] = useActionState(eliminarConta, null);

  return (
    <form action={formAction}>
      {!confirmar ? (
        <button
          type="button"
          onClick={() => setConfirmar(true)}
          className="btn btn-ghost dashboard-delete-button text-[13px] cursor-pointer"
        >
          <i className="ph ph-trash" aria-hidden="true"></i> Eliminar conta
        </button>
      ) : (
        <div className="space-y-3">
          <p className="dashboard-delete-warning">
            Esta ação é permanente e elimina os teus dados e anúncios.
          </p>
          <input
            type="password"
            name="password"
            placeholder="Confirma com a tua password"
            className="form-input"
            aria-label="Palavra-passe para confirmar a eliminação"
            required
          />
          {estado?.erro && <p className="dashboard-form-error" role="alert">{estado.erro}</p>}
          <div className="flex gap-2">
            <button type="submit" className="btn btn-danger text-[13px]">
              Eliminar definitivamente
            </button>
            <button type="button" onClick={() => setConfirmar(false)} className="btn btn-ghost text-[13px]">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
