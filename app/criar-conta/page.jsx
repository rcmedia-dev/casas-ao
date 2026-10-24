/* Criar conta (signup) — variação 09: foto full-bleed + cartão translúcido (tokens casas.ao) */
import Image from "next/image";
import Link from "next/link";
import CriarContaForm from "./form";

export const metadata = {
  title: "Criar conta — casas.ao",
  description: "Cria a tua conta casas.ao: guarda imóveis, recebe alertas e fala direto com anunciantes verificados.",
  alternates: { canonical: "/criar-conta" },
};

export default function CriarContaPage() {
  return (
    <section className="authpage" id="criar-conta" aria-labelledby="signupTitle">
      <Image className="authbg" src="/luanda-login-bg.avif" alt="" fill priority sizes="100vw" />
      <div className="authveil" aria-hidden="true"></div>

      <div className="authglass">
        <Link href="/" className="authlogo" aria-label="casas.ao — página inicial">casas<b>.ao</b><span className="dot" aria-hidden="true"></span></Link>
        <h1 id="signupTitle">Criar conta</h1>
        <p className="asub">Leva menos de um minuto. Depois é só começar a procura.</p>

        <CriarContaForm />

        <p className="aswitch">
          Já tens conta? <Link href="/entrar">Entrar</Link>
        </p>
      </div>
    </section>
  );
}
