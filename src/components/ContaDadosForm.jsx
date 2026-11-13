"use client";

import { useActionState } from "react";
import { guardarConta } from "../../app/actions";

export default function ContaDadosForm({ user, telefone }) {
  const [estado, formAction] = useActionState(guardarConta, null);

  return (
    <form action={formAction} noValidate>
      <div className="space-y-4">
        <div>
          <label className="form-label" htmlFor="id_username">Nome</label>
          <input
            type="text"
            name="username"
            id="id_username"
            className="form-input"
            defaultValue={user.username || ""}
            required
            aria-invalid={estado?.campo === "username"}
            aria-describedby={estado?.campo === "username" ? "username-error" : undefined}
          />
          {estado?.campo === "username" && <p className="dashboard-form-error" id="username-error" role="alert">{estado.erro}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="id_first_name">Nome próprio <span>(opcional)</span></label>
          <input
            type="text"
            name="first_name"
            id="id_first_name"
            className="form-input"
            defaultValue={user.first_name || ""}
          />
        </div>
        <div>
          <label className="form-label" htmlFor="id_email">Email</label>
          <input
            type="email"
            name="email"
            id="id_email"
            className="form-input"
            defaultValue={user.email || ""}
          />
          {estado?.campo === "email" && <p className="dashboard-form-error" role="alert">{estado.erro}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="id_telefone">Telefone</label>
          <input
            type="text"
            name="telefone"
            id="id_telefone"
            className="form-input"
            defaultValue={telefone || ""}
          />
        </div>
      </div>
      <button type="submit" className="btn btn-primary mt-6">
        <i className="ph ph-floppy-disk" aria-hidden="true"></i>
        Guardar alterações
      </button>
    </form>
  );
}
