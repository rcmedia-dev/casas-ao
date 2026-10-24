/* Formulário "Entrar" — autenticação local via localStorage e redireciona ao /dashboard */
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { findConta, saveLocalUser } from "../../src/auth";
import EyeIcon from "../../src/components/EyeIcon";

export default function EntrarForm() {
  const router = useRouter();
  const [verPass, setVerPass] = useState(false);

  const aoSubmeter = (e) => {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const email = String(dados.get("email") || "").trim();
    const conta = findConta(email);
    saveLocalUser({ nome: conta?.nome || "Utilizador casas.ao", email });
    router.push("/dashboard");
  };

  return (
    <form action="/entrar" method="get" onSubmit={aoSubmeter}>
      <div className="afield">
        <label htmlFor="lEmail">E-mail</label>
        <input id="lEmail" type="email" name="email" placeholder="o-teu@email.ao" autoComplete="email" required />
      </div>
      <div className="afield">
        <label htmlFor="lPass">Password</label>
        <div className="apass">
          <input id="lPass" type={verPass ? "text" : "password"} name="password" placeholder="••••••••" autoComplete="current-password" minLength="8" required />
          <button
            type="button"
            className="aeye"
            onClick={() => setVerPass((v) => !v)}
            aria-pressed={verPass}
            aria-label={verPass ? "Esconder password" : "Ver password"}
          >
            <EyeIcon open={verPass} />
          </button>
        </div>
      </div>
      <div className="authfaux">
        <label><input type="checkbox" name="manterSessao" /> Manter sessão</label>
        <a href="mailto:ola@casas.ao?subject=Recuperar%20password">Esqueci a password</a>
      </div>
      <button className="abtn" type="submit">Entrar →</button>
    </form>
  );
}
