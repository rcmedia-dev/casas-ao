"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loginApi, readLocalUser } from "../../src/auth.js";

export default function EntrarPage() {
  const router = useRouter();
  const [erro, setErro] = useState(false);
  const [aCarregar, setACarregar] = useState(false);
  const [next, setNext] = useState("");

  useEffect(() => {
    setNext(new URLSearchParams(window.location.search).get("next") || "");
    if (readLocalUser()) router.replace("/");
  }, [router]);

  const submeter = async (event) => {
    event.preventDefault();
    if (aCarregar) return;
    setErro(false);
    setACarregar(true);
    const dados = new FormData(event.currentTarget);
    try {
      await loginApi({
        identifier: String(dados.get("username") || "").trim(),
        password: String(dados.get("password") || ""),
      });
      router.push(next || "/");
      router.refresh();
    } catch {
      setErro(true);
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
        <h2 className="text-center text-2xl font-extrabold mb-2">Bem-vindo de volta</h2>
        <p className="text-center text-muted text-sm mb-8">Entre na sua conta Casas.ao</p>

        <form method="post" className="space-y-4" onSubmit={submeter}>
          {erro && (
            <div className="text-sm text-red-600 flex items-center gap-2 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              <i className="ph ph-warning"></i> Credenciais inválidas. Tente novamente.
            </div>
          )}
          <div>
            <label className="small-label">Email</label>
            <input
              type="text"
              name="username"
              required
              placeholder="o.seu@email.com"
              className="form-input"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="small-label">Password</label>
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••"
              className="form-input"
              autoComplete="current-password"
            />
          </div>
          <input type="hidden" name="next" value={next} />
          <button className="btn btn-primary btn-block mt-2" type="submit">
            <i className="ph ph-sign-in"></i> Entrar
          </button>
        </form>
        <p className="text-center text-sm text-muted mt-6">
          Ainda não tem conta?{" "}
          <a href="/criar-conta" className="text-primary font-semibold hover:underline">Registe-se</a>
        </p>
      </div>
    </div>
  );
}
