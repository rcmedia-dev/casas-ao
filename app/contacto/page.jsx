/* Contacto — layout "cartão" com info + formulário (cores, raios e dizeres casas.ao) */
export const metadata = {
  title: "Contacto — fala connosco | casas.ao",
  description: "Fala com a equipa casas.ao: dúvidas sobre anúncios, agências e cobertura em todo o país.",
  alternates: { canonical: "/contacto" },
};

export default function ContactoPage() {
  return (
    <section className="properties" id="contacto" aria-labelledby="contactoTitle">
      <div className="container">
        <div className="ctcard">
          <div className="cttop">
            <div className="ctinfo">
              <h1 id="contactoTitle">Fala connosco</h1>
              <p>
                Obrigado pela visita! Seja uma dúvida sobre um anúncio, uma sugestão ou só um olá — a equipa
                casas.ao quer ouvir. Fala direto connosco, sem intermediários.
              </p>
              <p className="ctsub">Manda uma linha ao lado ou usa o formulário para entrarmos em contacto.</p>

              <div className="ctgrid">
                <div className="ctitem">
                  <h3>Escreve-nos</h3>
                  <p>A equipa responde em dia útil.</p>
                  <a href="mailto:ola@casas.ao">ola@casas.ao</a>
                </div>
                <div className="ctitem">
                  <h3>Liga-nos</h3>
                  <p>Segunda a sexta, 8h–17h (WAT).</p>
                  <a href="tel:+244900000000">+244 900 000 000</a>
                </div>
                <div className="ctitem">
                  <h3>Visita-nos</h3>
                  <p>Passe pela nossa base em Luanda</p>
                  <p>Talatona · Belas Business Park, Luanda, Angola</p>
                </div>
                <div className="ctitem">
                  <h3>Horário</h3>
                  <p>Segunda a sexta · 8h–17h</p>
                  <p>Cobrimos as 18 províncias — online.</p>
                </div>
              </div>
            </div>

            <form className="ctform" action="/contacto" method="get">
              <div className="ctrow">
                <div>
                  <label className="sr-only" htmlFor="ctNome">Nome</label>
                  <input id="ctNome" type="text" name="nome" placeholder="Nome*" autoComplete="given-name" required />
                </div>
                <div>
                  <label className="sr-only" htmlFor="ctApelido">Apelido</label>
                  <input id="ctApelido" type="text" name="apelido" placeholder="Apelido*" autoComplete="family-name" required />
                </div>
              </div>
              <label className="sr-only" htmlFor="ctEmail">E-mail</label>
              <input id="ctEmail" type="email" name="email" placeholder="O teu e-mail*" autoComplete="email" required />
              <label className="sr-only" htmlFor="ctMsg">Mensagem</label>
              <textarea id="ctMsg" name="mensagem" placeholder="A tua mensagem*" rows="4" minLength="10" maxLength="1500" required />
              <button className="ctsend" type="submit">Enviar mensagem →</button>
              <small className="ctnote">Respondemos em dia útil até às 17:30.</small>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
