/* Criar conta (signup) — redesign Doma: formulário limpo, sem foto de fundo */
import Link from "next/link";
import CriarContaForm from "./form";

export const metadata = {
  title: "Criar conta — casas.ao",
  description: "Cria a tua conta casas.ao: guarda imóveis, recebe alertas e fala direto com anunciantes verificados.",
  alternates: { canonical: "/criar-conta" },
};

export default function CriarContaPage() {
  return (
    <main className="autx" id="criar-conta" aria-labelledby="signupTitle">
      <Link href="/" className="autx-logo" aria-label="casas.ao — página inicial">casas<b>.ao</b></Link>
      <h1 id="signupTitle">Criar conta</h1>
      <p className="autx-sub">Leva menos de um minuto. Depois é só começar a procura.</p>

      <CriarContaForm />

      <p className="autx-switch">
        Já tem conta? <Link href="/entrar">Entrar</Link>
      </p>
    </main>
  );
}
