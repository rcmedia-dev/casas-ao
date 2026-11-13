"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerApi } from "../../src/auth.js";

export default function CriarContaPage() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [aCarregar, setACarregar] = useState(false);

  const submeter = async (event) => {
    event.preventDefault();
    if (aCarregar) return;
    setErro("");
    setACarregar(true);
    const dados = new FormData(event.currentTarget);
    const nome = String(dados.get("username") || "").trim();
    const email = String(dados.get("email") || "").trim();
    const password = String(dados.get("password1") || "");
    const confirmar = String(dados.get("password2") || "");

    if (password !== confirmar) {
      setErro("Os dois campos de palavra-passe não coincidem.");
      setACarregar(false);
      return;
    }

    try {
      await registerApi({ username: nome, nome, email, password });
      router.push("/");
      router.refresh();
    } catch (err) {
      setErro(err.message || "Erro ao criar conta");
      setACarregar(false);
    }
  };

  return (
    <div
      className="min-h-[calc(100vh-72px)] grid place-items-center px-6 py-16"
      style={{ background: "linear-gradient(135deg, rgba(7,149,214,.05), rgba(246,189,5,.05))" }}
    >
      <div className="bg-white border border-line rounded-md p-12 max-w-[460px] w-full">
        <div className="flex justify-center mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/Casas_ao_Fivicon1.png" alt="Casas.ao" width="36" height="36" />
        </div>
        <h2 className="text-center text-2xl font-extrabold mb-2">Criar conta</h2>
        <p className="text-center text-muted text-sm mb-8">Junte-se à Casas.ao em menos de 1 minuto</p>

        <form method="post" className="space-y-4" onSubmit={submeter}>
          {erro && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {erro}
            </div>
          )}
          <div>
            <label className="small-label">Nome completo</label>
            <input type="text" name="username" required placeholder="O seu nome" className="form-input" />
          </div>
          <div>
            <label className="small-label">Email</label>
            <input type="email" name="email" required placeholder="o.seu@email.com" className="form-input" />
          </div>
          <div>
            <label className="small-label">Password</label>
            <input type="password" name="password1" required placeholder="Mínimo 8 caracteres" className="form-input" />
          </div>
          <div>
            <label className="small-label">Confirmar password</label>
            <input type="password" name="password2" required placeholder="Repita a password" className="form-input" />
          </div>
          <div className="mt-1">
            <label className="block font-normal flex gap-2 items-start">
              <input type="checkbox" required className="mt-1" />
              <span className="text-[13px] text-muted">
                Aceito os <a href="/termos" className="text-primary">termos</a> e a{" "}
                <a href="/privacidade" className="text-primary">política de privacidade</a>.
              </span>
            </label>
          </div>
          <button className="btn btn-primary btn-block mt-2" type="submit">
            <i className="ph ph-user-plus"></i> Criar conta
          </button>
        </form>
        <p className="text-center text-sm text-muted mt-6">
          Já tem conta?{" "}
          <a href="/entrar" className="text-primary font-semibold hover:underline">Entrar</a>
        </p>
      </div>
    </div>
  );
}
