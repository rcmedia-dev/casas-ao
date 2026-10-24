/* Formulário "Criar conta" — guarda a conta localmente e redireciona ao /dashboard */
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { saveConta, saveLocalUser } from "../../src/auth";
import EyeIcon from "../../src/components/EyeIcon";

export default function CriarContaForm() {
  const router = useRouter();
  const [aceitou, setAceitou] = useState(false);
  const [verPass, setVerPass] = useState(false);
  const [tipo, setTipo] = useState("comprador");

  const aoSubmeter = (e) => {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const nome = String(dados.get("nome") || "").trim();
    const email = String(dados.get("email") || "").trim();
    const conta = { nome, email, tipo };
    saveConta(conta);
    saveLocalUser(conta);
    router.push("/dashboard");
  };

  return (
    <form action="/criar-conta" method="get" onSubmit={aoSubmeter}>
      <div className="afield">
        <label htmlFor="sNome">Nome completo</label>
        <input id="sNome" type="text" name="nome" placeholder="Ex.: Ana E. Simão" autoComplete="name" required />
      </div>
      <div className="afield">
        <label htmlFor="sEmail">E-mail</label>
        <input id="sEmail" type="email" name="email" placeholder="o-teu@email.ao" autoComplete="email" required />
      </div>
      <div className="afield">
        <label htmlFor="sPass">Password</label>
        <div className="apass">
          <input id="sPass" type={verPass ? "text" : "password"} name="password" placeholder="Mín. 8 caracteres" autoComplete="new-password" minLength="8" required />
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
        <small className="ahint">Mistura letras e números.</small>
      </div>
      <fieldset className="atipo">
        <legend>O que vens fazer no casas.ao?</legend>
        <div className="atipo-seg" role="radiogroup" aria-label="Tipo de conta">
          <button type="button" className={tipo === "comprador" ? "on" : ""} onClick={() => setTipo("comprador")}>
            <strong>Comprar ou arrendar</strong>
            <span>Guardar favoritos e pesquisas</span>
          </button>
          <button type="button" className={tipo === "anunciante" ? "on" : ""} onClick={() => setTipo("anunciante")}>
            <strong>Anunciar imóveis</strong>
            <span>Publicar e gerir os meus anúncios</span>
          </button>
        </div>
      </fieldset>

      <div className="authfaux">
        <label>
          <input
            type="checkbox"
            name="termos"
            checked={aceitou}
            onChange={(e) => setAceitou(e.target.checked)}
          />
          Aceito os <Link href="/contacto">termos</Link> e a <Link href="/contacto">política de privacidade</Link> do casas.ao
        </label>
      </div>
      <button className="abtn" type="submit" disabled={!aceitou} aria-disabled={!aceitou}>
        Criar conta →
      </button>
    </form>
  );
}
