/* Entrar (login) — variação 09: foto full-bleed + cartão translúcido (tokens casas.ao) */
import Image from "next/image";
import Link from "next/link";
import EntrarForm from "./form";

export const metadata = {
  title: "Entrar — casas.ao",
  description: "Entra na tua conta casas.ao para gerir anúncios, favoritos e conversas com compradores.",
  alternates: { canonical: "/entrar" },
};

export default function EntrarPage() {
  return (
    <section className="authpage" id="entrar" aria-labelledby="entrarTitle">
      <Image className="authbg" src="/luanda-login-bg.avif" alt="" fill priority sizes="100vw" />
      <div className="authveil" aria-hidden="true"></div>

      <div className="authglass">
        <Link href="/" className="authlogo" aria-label="casas.ao — página inicial">casas<b>.ao</b><span className="dot" aria-hidden="true"></span></Link>
        <h1 id="entrarTitle">Bem-vindo de volta</h1>
        <p className="asub">Entra com a tua conta para continuar onde deixaste.</p>

        <EntrarForm />

        <p className="aswitch">
          Sem conta? <Link href="/criar-conta">Criar conta</Link>
        </p>
      </div>
    </section>
  );
}
