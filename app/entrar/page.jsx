/* Entrar (login) — redesign Doma: formulário limpo, sem foto de fundo */
import Link from "next/link";
import EntrarForm from "./form";

export const metadata = {
  title: "Entrar — casas.ao",
  description: "Entra na tua conta casas.ao para gerir anúncios, favoritos e conversas com compradores.",
  alternates: { canonical: "/entrar" },
};

export default function EntrarPage() {
  return (
    <main className="autx" id="entrar" aria-labelledby="entrarTitle">
      <Link href="/" className="autx-logo" aria-label="casas.ao — página inicial">casas<b>.ao</b></Link>
      <h1 id="entrarTitle">Bem-vindo de volta</h1>
      <p className="autx-sub">Entra com a tua conta para continuar onde deixaste.</p>

      <EntrarForm />

      <p className="autx-switch">
        Ainda não tem conta? <Link href="/criar-conta">Criar conta</Link>
      </p>
    </main>
  );
}
