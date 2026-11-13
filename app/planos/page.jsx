/* Planos do casas.ao — cards com upgrade de demonstração (grava plano na conta local) */
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { readLocalUser } from "../../src/auth";
import { PLANOS, planoPorId, definirPlano } from "../../src/planos";
import { addNotificacao } from "../../src/notificacoes";

export default function PlanosPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [ok, setOk] = useState("");

  useEffect(() => {
    setUser(readLocalUser());
  }, []);

  const escolher = (planoId) => {
    if (!user) {
      router.push("/criar-conta");
      return;
    }
    definirPlano(user.email, planoId);
    const p = planoPorId(planoId);
    addNotificacao(user.email, `Plano atualizado: ${p.nome} (${p.precoTexto}).`, "★");
    setUser(readLocalUser());
    setOk(p.nome);
    setTimeout(() => router.push("/dashboard"), 900);
  };

  return (
    <section className="py-14 md:py-20" id="planos" aria-labelledby="planosTitle">
      <div className="max-w-page mx-auto px-6">
        <div className="max-w-[620px]">
          <p className="eyebrow">Planos casas.ao</p>
          <h1 id="planosTitle" className="text-3xl md:text-[42px] font-extrabold tracking-tight leading-[1.1]">
            Publica mais, aparece primeiro
          </h1>
          <p className="text-muted text-[15px] leading-relaxed mt-4">
            Muda de plano quando quiseres — a alteração fica ativa na hora. Sem contrato de fidelidade.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3 items-stretch">
          {PLANOS.map((p) => {
            const atual = user?.plano === p.id;
            const [valor, periodo] = p.precoTexto.split("/");
            return (
              <article
                key={p.id}
                className={`card flex flex-col p-6 ${p.destaque ? "border-primary shadow-cardlg" : ""}`}
              >
                <div className="flex flex-wrap gap-2 min-h-[26px]">
                  {p.destaque && (
                    <span className="inline-flex items-center rounded-md bg-primary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                      Mais escolhido
                    </span>
                  )}
                  {atual && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-primary bg-primary/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
                      <i className="ph-fill ph-check-circle" aria-hidden="true"></i> O teu plano
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-[19px] font-bold leading-tight">{p.nome}</h2>
                <p className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-[32px] font-extrabold tracking-tight leading-none">{valor.trim()}</span>
                  {periodo && (
                    <span className="text-[12px] font-semibold uppercase tracking-wide text-muted">
                      /{periodo.trim()}
                    </span>
                  )}
                </p>

                <ul className="mt-6 pt-5 border-t border-line space-y-3 text-[13px] leading-snug">
                  {p.perks.map((k) => (
                    <li key={k} className="flex items-start gap-2.5">
                      <i className="ph ph-check-circle text-primary text-base mt-0.5" aria-hidden="true"></i>
                      <span>{k}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={`btn mt-auto w-full disabled:opacity-60 disabled:cursor-not-allowed ${
                    atual ? "btn-ghost" : p.id === "gratuito" ? "btn-ghost" : "btn-primary"
                  }`}
                  disabled={atual}
                  onClick={() => escolher(p.id)}
                >
                  {atual ? "Plano atual" : p.id === "gratuito" ? "Manter gratuito" : `Mudar para ${p.nome}`}
                </button>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-md border border-line bg-white px-5 py-4">
          <i className="ph ph-info text-primary text-lg mt-0.5" aria-hidden="true"></i>
          <p className="text-[12.5px] text-muted leading-relaxed">
            Demo: os planos são simulados no teu browser (sem pagamento). Dúvidas comerciais:{" "}
            <a href="mailto:ola@casas.ao" className="font-semibold text-primary hover:text-primary-dark transition">
              ola@casas.ao
            </a>{" "}
            ·{" "}
            <Link href="/contacto" className="font-semibold text-primary hover:text-primary-dark transition">
              Contacto
            </Link>
          </p>
        </div>

        {ok && (
          <p
            className="mt-4 flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-semibold text-primary-dark"
            role="status"
          >
            <i className="ph ph-check-circle" aria-hidden="true"></i>
            Plano {ok} ativo — a abrir o teu painel…
          </p>
        )}
      </div>
    </section>
  );
}
