"use client";

import { useActionState } from "react";
import { alterarPassword } from "../../app/actions";

export default function ContaPasswordForm() {
  const [estado, formAction] = useActionState(alterarPassword, null);

  return (
    <form action={formAction} noValidate>
      <div className="space-y-4">
        <div>
          <label className="form-label" htmlFor="id_old_password">Palavra-passe atual</label>
          <input
            type="password"
            name="old_password"
            id="id_old_password"
            className="form-input"
            autoComplete="current-password"
            required
          />
        </div>
        <div>
          <label className="form-label" htmlFor="id_new_password1">Nova palavra-passe</label>
          <input
            type="password"
            name="new_password1"
            id="id_new_password1"
            className="form-input"
            autoComplete="new-password"
            required
          />
        </div>
        <div>
          <label className="form-label" htmlFor="id_new_password2">Confirmar nova palavra-passe</label>
          <input
            type="password"
            name="new_password2"
            id="id_new_password2"
            className="form-input"
            autoComplete="new-password"
            required
          />
        </div>
        {estado?.erro && <p className="dashboard-form-error" role="alert">{estado.erro}</p>}
      </div>
      <div className="mt-6 flex items-center gap-3">
        <button type="submit" className="btn btn-primary">
          <i className="ph ph-lock-key" aria-hidden="true"></i>
          Alterar password
        </button>
        <a href="/conta" className="text-sm font-semibold text-muted hover:text-primary">
          Cancelar
        </a>
      </div>
      <div className="dashboard-password-guidance">
        <p>Uma boa palavra-passe deve:</p>
        <ul>
          <li>Conter pelo menos 8 caracteres.</li>
          <li>Não ser igual a uma palavra-passe comum ou apenas numérica.</li>
          <li>Não incluir informação pessoal facilmente identificável.</li>
        </ul>
      </div>
    </form>
  );
}
