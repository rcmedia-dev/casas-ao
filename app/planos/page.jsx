/* Planos do casas.ao — cards com upgrade de demonstração (grava plano na conta local) */
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { readLocalUser } from "../../src/auth";
import { PLANOS, planoPorId, definirPlano } from "../../src/planos";
import { addNotificacao } from "../../src/notificacoes";

function fmt(n) {
  return new Intl.NumberFormat("pt-AO").format(n);
}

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
    <section className="planos" id="planos" aria-labelledby="planosTitle">
      <div className="container planos-in">
        <p className="planos-topo">Planos casas.ao</p>
        <h1 id="planosTitle">Publica mais, aparece primeiro</h1>
        <p className="planos-sub">
          Muda de plano quando quiseres — a alteração fica ativa na hora. Sem contrato de fidelidade.
        </p>

        <div className="planos-grid">
          {PLANOS.map((p) => {
            const atual = user?.plano === p.id;
            return (
              <article className="plano-card" key={p.id}>
                {p.destaque && <span className="plano-tag pop">Mais escolhido</span>}
                {atual && <span className="plano-tag">O teu plano</span>}
                <h2>{p.nome}</h2>
                <p className="plano-preco">{p.precoTexto}</p>
                <ul className="plano-perks">
                  {p.perks.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={p.id === "gratuito" ? "plano-btn" : "plano-btn prim"}
                  disabled={atual}
                  onClick={() => escolher(p.id)}
                >
                  {atual ? "Plano atual" : p.id === "gratuito" ? "Manter gratuito" : `Mudar para ${p.nome}`}
                </button>
              </article>
            );
          })}
        </div>

        <p className="planos-nota">
          Demo: os planos são simulados no teu browser (sem pagamento). Dúvidas comerciais: <a href="mailto:ola@casas.ao">ola@casas.ao</a> · <Link href="/contacto">Contacto</Link>
        </p>
        {ok && <p className="planos-ok" role="status">Plano {ok} ativo — a abrir o teu painel…</p>}
      </div>
    </section>
  );
}
