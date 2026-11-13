const TEAM = [
  { nome: "Ana Silva", role: "CEO & Fundadora", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200" },
  { nome: "Rui Costa", role: "CTO", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
  { nome: "Marta Ferreira", role: "Head of UX", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200" },
  { nome: "Pedro Santos", role: "Diretor Comercial", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200" },
];

const WHY = [
  { icon: "ph-target", title: "Transparência", text: "Informação clara em cada anúncio, sem surpresas." },
  { icon: "ph-lightning", title: "Rapidez", text: "Processos ágeis do primeiro contacto à escritura." },
  { icon: "ph-handshake", title: "Confiança", text: "Agentes verificados e acompanhamento personalizado." },
];

const TEAM_BORDER = ["var(--color-primary)", "var(--color-orange)", "var(--color-accent)", "var(--color-muted)"];

export default function SobrePage() {
  return (
    <>
      {/* HERO — editorial, assimétrico */}
      <section
        className="text-white"
        style={{
          background:
            "linear-gradient(120deg, rgba(7,149,214,.94) 0%, rgba(6,120,175,.94) 55%, rgba(5,96,142,.96) 100%), url('https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1600') center/cover",
        }}
      >
        <div className="max-w-page mx-auto px-6 pt-20 pb-0">
          <div className="grid lg:grid-cols-[1.25fr_1fr] gap-10 items-end">
            <div className="pb-12">
              <span className="inline-block text-[12px] font-bold uppercase tracking-[0.2em] text-accent border-b border-accent/60 pb-1.5 mb-7">
                Sobre nós
              </span>
              <h1 className="text-4xl md:text-[54px] font-extrabold tracking-tight leading-[1.08]">
                A casa certa<br />começa com confiança.
              </h1>
              <p className="text-[16px] opacity-90 mt-6 max-w-[520px] leading-relaxed">
                Somos uma plataforma imobiliária angolana. Fazemos a compra, venda e arrendamento com
                informação verificada, agentes responsáveis e zero ruído.
              </p>
            </div>
            <div className="hidden lg:block pb-12">
              <dl className="grid grid-cols-2 gap-x-8 gap-y-6">
                <div className="border-t border-white/25 pt-4">
                  <dd className="text-3xl font-extrabold leading-none">12</dd>
                  <dt className="text-[12.5px] opacity-80 mt-1.5 uppercase tracking-wider">Imóveis ativos</dt>
                </div>
                <div className="border-t border-white/25 pt-4">
                  <dd className="text-3xl font-extrabold leading-none">6</dd>
                  <dt className="text-[12.5px] opacity-80 mt-1.5 uppercase tracking-wider">Agentes</dt>
                </div>
                <div className="border-t border-white/25 pt-4">
                  <dd className="text-3xl font-extrabold leading-none">9</dd>
                  <dt className="text-[12.5px] opacity-80 mt-1.5 uppercase tracking-wider">Imobiliárias</dt>
                </div>
                <div className="border-t border-white/25 pt-4">
                  <dd className="text-3xl font-extrabold leading-none">24h</dd>
                  <dt className="text-[12.5px] opacity-80 mt-1.5 uppercase tracking-wider">Verificação</dt>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* MISSÃO — três colunas alinhadas por hairline */}
      <section className="py-24">
        <div className="max-w-page mx-auto px-6">
          <div className="grid lg:grid-cols-[1fr_1.6fr] gap-10 mb-14">
            <span className="eyebrow !mb-0 self-start pt-3">O que nos guia</span>
            <h2 className="text-3xl md:text-[38px] font-extrabold tracking-tight leading-tight">
              Comprar casa devia ser um processo claro.<br />
              <span className="text-muted">Nós tornamos.</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 lg:gap-0 gap-7">
            {WHY.map((why, idx) => (
              <div
                key={why.title}
                className={`border-t-2 pt-8 ${idx !== WHY.length - 1 ? "md:border-r md:border-line md:pr-10" : ""} ${
                  idx !== 0 ? "md:pl-10" : ""
                }`}
                style={{ borderTopColor: idx === 0 ? "var(--primary)" : idx === 1 ? "var(--orange)" : "var(--accent)" }}
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <i className={`ph ${why.icon} text-2xl text-primary`}></i>
                  <span className="text-[12px] font-bold uppercase tracking-widest text-muted">0{idx + 1}</span>
                </div>
                <h3 className="text-[19px] font-bold mb-2.5">{why.title}</h3>
                <p className="text-muted text-[15px] leading-relaxed">{why.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HISTÓRIA — linha do tempo editorial com foto única */}
      <section className="py-24" style={{ background: "linear-gradient(180deg, white 0%, var(--color-body) 100%)" }}>
        <div className="max-w-page mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <article>
              <span className="eyebrow">Porque existimos</span>
              <h2 className="text-3xl md:text-[38px] font-extrabold tracking-tight leading-tight mt-2 mb-10">
                Nascemos da frustração de comprar casa em Angola
              </h2>
              <ol className="relative border-l-2 ml-1.5" style={{ borderColor: "var(--line)" }}>
                <li className="pb-10 pl-8 relative">
                  <span
                    className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2"
                    style={{
                      background: "var(--primary)",
                      borderColor: "white",
                      boxShadow: "0 0 0 2px rgba(7,149,214,.25)",
                    }}
                  ></span>
                  <time className="text-[12px] font-bold uppercase tracking-widest text-primary" datetime="2021">
                    O problema
                  </time>
                  <h3 className="text-[19px] font-bold mt-1.5 mb-2">Anúncios que não correspondiam à realidade</h3>
                  <p className="text-muted text-[15px] leading-relaxed">
                    Imóveis já vendidos, fotos antigas, contactos que nunca respondiam. Informação espalhada por
                    sites e papel — cada pormenor guardado num sítio diferente.
                  </p>
                </li>
                <li className="pb-10 pl-8 relative">
                  <span
                    className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2"
                    style={{
                      background: "var(--orange)",
                      borderColor: "white",
                      boxShadow: "0 0 0 2px rgba(245,112,37,.25)",
                    }}
                  ></span>
                  <time
                    className="text-[12px] font-bold uppercase tracking-widest"
                    style={{ color: "var(--orange)" }}
                    datetime="2023"
                  >
                    A lacuna
                  </time>
                  <h3 className="text-[19px] font-bold mt-1.5 mb-2">Processos opacos em todas as partes</h3>
                  <p className="text-muted text-[15px] leading-relaxed">
                    Sem histórico de preço, sem contexto de zona, sem feedback. O comprador decide no escuro e o
                    vendedor nunca sabe quem o visita.
                  </p>
                </li>
                <li className="pl-8 relative">
                  <span
                    className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2"
                    style={{
                      background: "var(--accent)",
                      borderColor: "white",
                      boxShadow: "0 0 0 2px rgba(246,189,5,.3)",
                    }}
                  ></span>
                  <time
                    className="text-[12px] font-bold uppercase tracking-widest"
                    style={{ color: "var(--color-ink)" }}
                    datetime="2025"
                  >
                    A nossa resposta
                  </time>
                  <h3 className="text-[19px] font-bold mt-1.5 mb-2">Uma plataforma, uma fonte de verdade</h3>
                  <p className="text-muted text-[15px] leading-relaxed">
                    Toda a informação num só lugar — verificada em 24h, com agente identificado e histórico
                    visível. Simples por design.
                  </p>
                </li>
              </ol>
            </article>
            <figure className="lg:sticky lg:top-24">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="rounded-md object-cover w-full h-[420px]"
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1000"
                alt="Fachada de um apartamento renovado em Luanda"
              />
              <figcaption className="text-[12.5px] text-muted mt-3.5 flex items-center gap-2">
                <i className="ph ph-map-pin text-primary"></i>
                Onde tudo começou: um apartamento T2 em Miramar, Luanda.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* EQUIPA — colunas com hairline, sem caixas */}
      <section className="py-24 bg-white">
        <div className="max-w-page mx-auto px-6">
          <div className="grid lg:grid-cols-[1fr_1.6fr] gap-10 mb-14">
            <span className="eyebrow !mb-0 self-start pt-3">Quem faz a Casas.ao</span>
            <h2 className="text-3xl md:text-[38px] font-extrabold tracking-tight leading-tight">
              Uma equipa pequena,<br /><span className="text-muted">uma ambição grande.</span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM.map((m, idx) => (
              <div key={m.nome} className="border-t-2 pt-5" style={{ borderColor: TEAM_BORDER[idx] }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.img} alt={m.nome} className="w-14 h-14 rounded-md object-cover mb-4" />
                <strong className="block text-[15px] font-bold">{m.nome}</strong>
                <small className="block text-[12.5px] text-muted">{m.role}</small>
              </div>
            ))}
          </div>
          <div className="mt-12 pt-6 border-t border-line flex items-center justify-between flex-wrap gap-4">
            <p className="text-[15px] text-muted">Prefere falar com um consultor a sério?</p>
            <a
              href="/agentes"
              className="text-[14px] font-bold text-primary hover:text-primary-dark transition"
            >
              Conheça os nossos agentes <i className="ph ph-arrow-right ml-1"></i>
            </a>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="pb-24">
        <div className="max-w-page mx-auto px-6">
          <div
            className="rounded-md text-white p-12 lg:p-14 text-center shadow-card"
            style={{ background: "linear-gradient(135deg, var(--color-primary-light), var(--color-primary))" }}
          >
            <h2 className="text-2xl md:text-[34px] font-extrabold tracking-tight max-w-2xl mx-auto leading-snug">
              Pronto para encontrar — ou anunciar — o seu próximo imóvel?
            </h2>
            <p className="opacity-85 mt-4 max-w-[440px] mx-auto">
              Junte-se a quem já usa a Casas.ao todos os dias. Verificado, gratuito e sem compromisso.
            </p>
            <div className="flex gap-3 mt-8 flex-wrap justify-center">
              <a
                href="/imoveis"
                className="px-7 py-3.5 rounded-md text-sm font-bold text-ink"
                style={{ background: "var(--accent)" }}
              >
                Explorar imóveis <i className="ph ph-arrow-right ml-1"></i>
              </a>
              <a
                href="/anunciar"
                className="px-7 py-3.5 rounded-md text-sm font-bold text-white border border-white/40 hover:bg-white/10 transition"
              >
                Anunciar imóvel
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
