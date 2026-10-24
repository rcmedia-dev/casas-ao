import { locations } from "../data.js";

const fmt = new Intl.NumberFormat("pt-AO");

export default function SiteFooter() {
  return (
    <footer className="site" role="contentinfo">
      <div className="container">
        <div className="foot-grid">
          <div className="foot-brand">
            <a href="/" className="logo" aria-label="casas.ao — início">
              casas<span>.ao</span>
              <span className="dot" aria-hidden="true"></span>
            </a>
            <p>O marketplace imobiliário que liga pessoas às casas certas, com segurança e transparência.</p>
          </div>
          <div>
            <h4>Procurar em</h4>
            <ul>
              {locations.filter((l) => l.featured).map((l) => (
                <li key={l.id}>
                  <a href={`/imoveis?localizacao=${l.id}`}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Institucional</h4>
            <ul>
              <li><a href="/sobre">Sobre nós</a></li>
              <li><a href="/blog">Blog</a></li>
              <li><a href="/contacto">Contacto</a></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><a href="/termos">Termos de uso</a></li>
              <li><a href="/privacidade">Privacidade</a></li>
              <li><a href="/cookies">Cookies</a></li>
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <span>{`© ${fmt.format(new Date().getFullYear())} casas.ao — Todos os direitos reservados.`}</span>
          <span>Feito para ligar pessoas e lares</span>
        </div>
      </div>
    </footer>
  );
}
