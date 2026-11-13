"use client";
import { useEffect, useRef, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PropertyCard from "../../../src/components/PropertyCard";
import { toggleFavoritoApi } from "../../../src/favoritos.js";
import { readLocalUser, syncSession } from "../../../src/auth.js";
import { timesince } from "../../../src/lib/tempo.js";
import { intcommaDecimal } from "../../../src/lib/texto.js";

function loadLeaflet() {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve(window.L);
    const existing = document.querySelector("script[data-leaflet]");
    if (existing) {
      if (window.L) return resolve(window.L);
      existing.addEventListener("load", () => resolve(window.L));
      existing.addEventListener("error", () => reject(new Error("leaflet")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.defer = true;
    script.dataset.leaflet = "1";
    script.onload = () => resolve(window.L);
    script.onerror = () => reject(new Error("leaflet"));
    document.head.appendChild(script);
  });
}

export default function DetalheImovelPage({ params }) {
  const { id } = use(params);
  const router = useRouter();

  const urlsRef = useRef([]);

  const [imovel, setImovel] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [utilizador, setUtilizador] = useState(null);
  const [fav, setFav] = useState(false);
  const [semelhantes, setSemelhantes] = useState([]);

  const [lightbox, setLightbox] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const touchStart = useRef(0);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erroLead, setErroLead] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [shareHref, setShareHref] = useState("https://wa.me/");

  const mapRef = useRef(null);
  const copyTimer = useRef(null);

  useEffect(() => {
    let activo = true;
    fetch(`/api/imoveis/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!activo) return;
        if (data && !data.error) setImovel(data);
      })
      .catch(() => {})
      .finally(() => {
        if (activo) setCarregando(false);
      });
    return () => {
      activo = false;
    };
  }, [id]);

  useEffect(() => {
    let activo = true;
    const local = readLocalUser();
    if (local) setUtilizador(local);

    syncSession().then((user) => {
      if (!activo || !user) return;
      setUtilizador(user);
      setNome((atual) => atual || user.nome || "");
      setEmail((atual) => atual || user.email || "");
      setTelefone((atual) => atual || user.telefone || "");
    });

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    setShareHref(`https://wa.me/?text=${encodeURIComponent(window.location.href)}`);
  }, []);

  useEffect(() => {
    setCopiado(false);
    const timer = copyTimer.current;
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!imovel) return;
    document.title = `${imovel.titulo} — Casas.ao`;

    const dono = utilizador && Number(imovel.owner_id) === Number(utilizador.id);
    if (imovel.estado !== "publicado" && !dono) {
      router.replace("/imoveis");
      return;
    }

    let activo = true;
    fetch(`/api/imoveis?tipo=${encodeURIComponent(imovel.tipo)}&limit=4`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!activo || !data?.imoveis) return;
        setSemelhantes(
          data.imoveis.filter((p) => String(p.id) !== String(imovel.id)).slice(0, 3)
        );
      })
      .catch(() => {});

    return () => {
      activo = false;
    };
  }, [imovel, utilizador, router]);

  useEffect(() => {
    if (!imovel || !utilizador) return;
    let activo = true;
    fetch(`/api/imoveis/${imovel.numeric_id || imovel.id}/favorito`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (activo && data) setFav(Boolean(data.favorited));
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [imovel, utilizador]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event) => {
      if (event.key === "Escape") setLightbox(false);
      if (event.key === "ArrowRight") {
        setLightboxIdx((i) => (i + 1) % (urlsRef.current.length || 1));
      }
      if (event.key === "ArrowLeft") {
        setLightboxIdx((i) => (i - 1 + (urlsRef.current.length || 1)) % (urlsRef.current.length || 1));
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox]);

  const fotosGaleria = (imovel?.gallery || []).map((g) => g.url).filter(Boolean);
  const capa = imovel?.foto_capa || imovel?.img || fotosGaleria[0] || "";
  const urls = imovel ? (capa ? [capa] : []).concat(fotosGaleria.filter((u) => u !== capa)) : [];
  urlsRef.current = urls;
  const totalFotos = urls.length;
  const restoFotos = Math.max(0, totalFotos - 4);

  const agent = imovel?.agent || null;
  const agency = imovel?.agency || null;
  const telefoneContacto =
    imovel?.telefone_contacto ||
    agent?.telefone ||
    agency?.telefone ||
    "+244 226 400 000";
  const tel = telefoneContacto.replace(/ /g, "");
  let wa = telefoneContacto.replace(/\D/g, "");
  if (!wa.startsWith("244")) {
    wa = "244" + wa.replace(/^0+/, "");
  }
  const waText = encodeURIComponent(`Interesso-me pelo imóvel: ${imovel?.titulo || ""}`);

  const features = imovel?.features_list || [];
  const preco = imovel?.preco || imovel?.price?.amount || 0;
  const quartos = imovel?.quartos ?? 0;
  const wc = imovel?.wc ?? 1;
  const area = imovel?.area ?? 0;
  const tipologia = imovel?.tipologia || "T2";
  const dono = utilizador && imovel && Number(imovel.owner_id) === Number(utilizador.id);
  const podeFavoritar = Boolean(imovel) && !dono;

  const abrir = (i) => {
    setLightboxIdx(i);
    setLightbox(true);
  };
  const fechar = () => setLightbox(false);
  const prox = () => setLightboxIdx((i) => (i + 1) % (urls.length || 1));
  const anter = () => setLightboxIdx((i) => (i - 1 + (urls.length || 1)) % (urls.length || 1));
  const ligarSwipe = (px) => {
    const dx = px - touchStart.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) prox();
      else anter();
    }
  };

  const pedirLogin = () => {
    router.push(`/entrar?next=${encodeURIComponent(`/imovel/${id}`)}`);
  };

  const handleToggleFav = async () => {
    if (!imovel) return;
    if (!utilizador) {
      pedirLogin();
      return;
    }
    try {
      const resultado = await toggleFavoritoApi(imovel.numeric_id || imovel.id);
      setFav(Boolean(resultado));
    } catch (err) {
      if (err.code === "AUTH") {
        setUtilizador(null);
        pedirLogin();
      }
    }
  };

  const enviarLead = async (event) => {
    event.preventDefault();
    if (enviando || enviado || !imovel) return;
    setErroLead("");
    setEnviando(true);
    try {
      const res = await fetch(`/api/imoveis/${imovel.numeric_id || imovel.id}/lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome,
          email,
          telefone,
          mensagem,
          origem: "imovel",
        }),
      });
      if (!res.ok) throw new Error("lead");
      setEnviado(true);
      setMensagem("");
    } catch {
      setErroLead("Não foi possível enviar a mensagem. Tente novamente ou use o WhatsApp.");
    } finally {
      setEnviando(false);
    }
  };

  const copiarLink = () => {
    navigator.clipboard.writeText(window.location.href).catch(() => {});
    setCopiado(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopiado(false), 2000);
  };

  useEffect(() => {
    if (!imovel) return;
    const box = mapRef.current;
    if (!box) return;
    let map = null;
    let cancelado = false;
    const local = imovel.local || "";

    const fallback = (texto, icon) => {
      if (cancelado) return;
      box.classList.remove("text-white");
      box.classList.add("bg-gradient-to-br", "from-slate-200", "to-slate-300", "text-slate-500");
      const icone = document.createElement("i");
      icone.className = "ph " + (icon || "ph-map-trifold") + " text-3xl";
      const span = document.createElement("span");
      span.textContent = texto;
      box.replaceChildren(icone, span);
    };

    (async () => {
      let L;
      try {
        L = await loadLeaflet();
      } catch {
        return fallback("A biblioteca do mapa não pôde ser carregada");
      }
      if (!L) return fallback("A biblioteca do mapa não pôde ser carregada");

      try {
        const res = await fetch(`/api/imoveis/${imovel.numeric_id || imovel.id}/mapa`);
        if (!res.ok) throw new Error("Localização indisponível");
        const data = await res.json();
        if (cancelado) return;
        if (!data.coordinates) {
          return fallback(`${local} — localização aproximada indisponível`, "ph-map-pin-slash");
        }
        map = L.map(box, { scrollWheelZoom: false, attributionControl: true });
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "\u00a9 OpenStreetMap",
        }).addTo(map);
        map.setView([data.coordinates.lat, data.coordinates.lon], 14);
        const popup = L.popup({ maxWidth: 260 });
        const label = document.createElement("strong");
        label.textContent = data.label || local;
        popup.setContent(label);
        L.marker([data.coordinates.lat, data.coordinates.lon])
          .addTo(map)
          .bindPopup(popup)
          .openPopup();
      } catch {
        fallback("O mapa não pôde ser carregado");
      }
    })();

    return () => {
      cancelado = true;
      if (map) map.remove();
    };
  }, [imovel]);

  if (carregando) {
    return (
      <div className="max-w-page mx-auto px-6 py-20 text-center text-muted">
        <i className="ph ph-spinner-gap text-3xl animate-spin mb-2"></i>
        <p>A carregar imóvel...</p>
      </div>
    );
  }

  if (!imovel) {
    return (
      <div className="max-w-page mx-auto px-6 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Imóvel não encontrado</h2>
        <p className="text-muted mb-6">O anúncio que procura pode ter sido removido.</p>
        <Link href="/imoveis" className="btn btn-primary">Ver todos os imóveis</Link>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-page mx-auto px-6 pt-5 pb-28 md:pb-16">
        <div className="flex items-center gap-2 text-[13px] text-muted mb-5">
          <Link href="/" className="text-primary hover:underline">Início</Link>
          <i className="ph ph-caret-right text-xs opacity-60"></i>
          <Link href="/imoveis" className="text-primary hover:underline">Imóveis</Link>
          <i className="ph ph-caret-right text-xs opacity-60"></i>
          <span>{imovel.titulo}</span>
        </div>

        {/* GALERIA (mosaico + lightbox) */}
        {urls.length > 0 ? (
          <div className="rounded-md overflow-hidden mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 md:h-[520px]">
              <div
                className={`relative bg-slate-200 overflow-hidden ${
                  urls.length > 1 ? "md:col-span-2 md:row-span-2" : "md:col-span-4"
                } aspect-[16/9] max-md:aspect-[4/3] cursor-zoom-in group`}
                onClick={() => abrir(0)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={capa} alt={imovel.titulo} className="w-full h-full object-cover transition group-hover:scale-105" />
                <span className="absolute top-4 left-4 p-badge">Foto principal</span>
                <span className="absolute bottom-4 right-4 md:hidden inline-flex items-center gap-1.5 rounded-md bg-ink/70 text-white text-xs font-semibold px-2.5 py-1.5">
                  <i className="ph ph-images"></i> Ver {totalFotos} foto{totalFotos === 1 ? "" : "s"}
                </span>
              </div>

              {urls.slice(1, 4).map((u, idx) => (
                <div
                  key={idx}
                  className="hidden md:block relative bg-slate-200 overflow-hidden cursor-zoom-in group"
                  onClick={() => abrir(idx + 1)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={u}
                    alt={`Foto ${idx + 2} — ${imovel.titulo}`}
                    className="w-full h-full object-cover transition group-hover:scale-105"
                    loading="lazy"
                  />
                  {idx === Math.min(urls.length, 4) - 2 && restoFotos > 0 && (
                    <div className="absolute inset-0 bg-ink/55 grid place-items-center text-white font-bold text-base">
                      + {restoFotos} foto{restoFotos === 1 ? "" : "s"}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-md overflow-hidden mb-6">
            <div className="w-full aspect-[16/9] max-md:aspect-[4/3] grid place-items-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-400">
              <div className="text-center">
                <i className="ph ph-house text-4xl"></i>
                <p className="text-xs mt-1 font-medium">Sem foto de capa</p>
              </div>
            </div>
          </div>
        )}

        {/* LIGHTBOX */}
        {lightbox && (
          <div
            className="fixed inset-0 z-[200] bg-ink/95 flex items-center justify-center"
            onTouchStart={(e) => {
              touchStart.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => ligarSwipe(e.changedTouches[0].clientX)}
            onClick={(e) => {
              if (e.target === e.currentTarget) fechar();
            }}
          >
            <div className="absolute top-4 left-5 text-white font-semibold text-sm">
              {lightboxIdx + 1} / {urls.length}
            </div>
            <button
              type="button"
              className="absolute top-3 right-4 grid place-items-center size-10 rounded-md text-white hover:bg-white/10 transition"
              onClick={fechar}
              title="Fechar (Esc)"
            >
              <i className="ph ph-x text-2xl"></i>
            </button>
            <button
              type="button"
              className="absolute left-3 grid place-items-center size-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition"
              onClick={anter}
              title="Anterior (←)"
            >
              <i className="ph ph-caret-left text-xl"></i>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={urls[lightboxIdx]}
              alt="Foto ampliada"
              className="max-h-[85vh] max-w-[92vw] object-contain select-none"
            />
            <button
              type="button"
              className="absolute right-3 grid place-items-center size-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition"
              onClick={prox}
              title="Seguinte (→)"
            >
              <i className="ph ph-caret-right text-xl"></i>
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_380px] gap-10 pb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2 flex items-start justify-between gap-4">
              <span>{imovel.titulo}</span>
              {podeFavoritar && (
                <span className="shrink-0 mt-1">
                  <button
                    type="button"
                    onClick={handleToggleFav}
                    className={`w-10 h-10 grid place-items-center rounded-full bg-white/90 backdrop-blur border border-line text-lg transition hover:scale-105 ${
                      fav ? "text-red-600" : "text-ink"
                    }`}
                    title={
                      !utilizador
                        ? "Entrar para guardar nos favoritos"
                        : fav
                          ? "Remover dos favoritos"
                          : "Adicionar aos favoritos"
                    }
                  >
                    <i className={`${fav ? "ph-fill" : "ph"} ph-heart`}></i>
                  </button>
                </span>
              )}
            </h1>
            <div className="text-muted text-[15px] flex items-center gap-1.5 mb-3">
              <i className="ph ph-map-pin"></i> {imovel.local}
            </div>
            <div className="text-[34px] font-extrabold text-primary mb-1">
              Kz {intcommaDecimal(preco)}{" "}
              {imovel.tipo === "arrendar" && (
                <small className="text-base font-medium text-muted">/mês</small>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4 mb-8 text-[13px] text-muted">
              <span className="flex items-center gap-1.5">
                <i className="ph ph-eye text-base"></i> {imovel.views_count || 0} pessoa
                {(imovel.views_count || 0) === 1 ? "" : "s"} viram este imóvel
              </span>
              <span
                className="hidden md:inline-flex items-center gap-1.5"
                title={`Publicado há ${timesince(imovel.criado_em)}`}
              >
                <i className="ph ph-calendar-blank text-base"></i> {timesince(imovel.criado_em)} atrás
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5 mb-8 pb-8 border-b border-line">
              <div className="bg-white border border-line px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2">
                <i className="ph ph-bed text-primary"></i> {quartos} quartos
              </div>
              <div className="bg-white border border-line px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2">
                <i className="ph ph-bathtub text-primary"></i> {wc} WC
              </div>
              <div className="bg-white border border-line px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2">
                <i className="ph ph-ruler text-primary"></i> {area} m²
              </div>
              <div className="bg-white border border-line px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2">
                <i className="ph ph-buildings text-primary"></i> {tipologia}
              </div>
            </div>

            <div className="mb-10">
              <h2 className="text-xl font-bold mb-4 tracking-tight">Descrição</h2>
              {imovel.descricao ? (
                <p className="text-muted leading-relaxed mb-3 whitespace-pre-line">{imovel.descricao}</p>
              ) : (
                <p className="text-muted leading-relaxed mb-3">
                  O anunciante ainda não adicionou uma descrição para este imóvel.
                </p>
              )}
              {features.length > 0 && (
                <p className="text-muted leading-relaxed mb-3">
                  Este imóvel inclui: {features.map((f) => f.name).join(", ")}.
                </p>
              )}
            </div>

            <div className="mb-10">
              <h2 className="text-xl font-bold mb-4 tracking-tight">Características</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {features.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2.5 px-4 py-3 bg-white border border-line rounded-md text-sm"
                  >
                    <i className={`ph ${f.icon} text-primary`}></i> {f.name}
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-10">
              <h2 className="text-xl font-bold mb-4 tracking-tight">Localização</h2>
              <div
                ref={mapRef}
                className="h-80 rounded-md bg-slate-200 flex flex-col items-center justify-center gap-2 text-white font-bold text-[15px] border border-line"
              ></div>
            </div>
          </div>

          <aside>
            <div className="bg-white border border-line rounded-md p-6 lg:sticky lg:top-24 shadow-card">
              {agent && (
                <div className="flex items-center gap-3 pb-5">
                  <div className="w-14 h-14 rounded-full overflow-hidden bg-primary text-white grid place-items-center font-extrabold text-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={agent.foto} alt={agent.nome} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="font-bold text-base">{agent.nome}</div>
                    <div className="text-[13px] text-muted">{agent.role}</div>
                  </div>
                </div>
              )}

              <form onSubmit={enviarLead} id="lead-form" className="space-y-3.5 scroll-mt-24">
                <div>
                  <label className="small-label" htmlFor="lead-nome">Nome</label>
                  <input
                    id="lead-nome"
                    type="text"
                    name="nome"
                    required
                    placeholder="O seu nome"
                    className="form-input"
                    autoComplete="name"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                  />
                </div>
                <div>
                  <label className="small-label" htmlFor="lead-email">Email</label>
                  <input
                    id="lead-email"
                    type="email"
                    name="email"
                    required
                    placeholder="o.seu@email.com"
                    className="form-input"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="small-label" htmlFor="lead-telefone">Telefone</label>
                  <input
                    id="lead-telefone"
                    type="tel"
                    name="telefone"
                    required
                    placeholder="+244 9xx xxx xxx"
                    className="form-input"
                    autoComplete="tel"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                  />
                </div>
                <div>
                  <label className="small-label" htmlFor="lead-mensagem">Mensagem</label>
                  <textarea
                    id="lead-mensagem"
                    name="mensagem"
                    placeholder="Gostaria de agendar uma visita..."
                    className="form-input min-h-[80px] resize-y"
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                  ></textarea>
                </div>
                {enviado && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-2 text-sm text-primary bg-[rgba(7,149,214,.08)] border border-primary/20 rounded-md px-3 py-2"
                  >
                    <i className="ph ph-check-circle text-lg shrink-0"></i>
                    <span>Mensagem enviada! O agente responderá em breve.</span>
                  </div>
                )}
                {erroLead && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2"
                  >
                    <i className="ph ph-warning text-lg shrink-0"></i>
                    <span>{erroLead}</span>
                  </div>
                )}
                <button className="btn btn-primary btn-block" type="submit" disabled={enviando || enviado}>
                  {enviando ? (
                    <>
                      <i className="ph ph-spinner-gap animate-spin"></i> A enviar…
                    </>
                  ) : enviado ? (
                    <>
                      <i className="ph ph-check"></i> Mensagem enviada
                    </>
                  ) : (
                    <>
                      <i className="ph ph-paper-plane-tilt"></i> Enviar mensagem
                    </>
                  )}
                </button>
              </form>

              <div className="flex gap-2 my-3">
                <a href={`tel:${tel}`} className="btn btn-ghost flex-1 !py-2.5 text-[13px]">
                  <i className="ph ph-phone"></i> Ligar
                </a>
                <a
                  href={`https://wa.me/${wa}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-accent flex-1 !py-2.5 text-[13px]"
                >
                  <i className="ph ph-whatsapp-logo"></i> WhatsApp
                </a>
              </div>

              <div className="pt-3 border-t border-line flex gap-2">
                <button type="button" onClick={copiarLink} className="btn btn-ghost flex-1 !py-2.5 text-[13px]">
                  <i className={copiado ? "ph ph-check text-green-600" : "ph ph-link"}></i>
                  <span>{copiado ? "Link copiado!" : "Copiar link"}</span>
                </button>
                <a
                  href={shareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost flex-1 !py-2.5 text-[13px]"
                >
                  <i className="ph ph-share-network"></i> Partilhar
                </a>
              </div>
            </div>
          </aside>
        </div>

        {semelhantes.length > 0 && (
          <div className="pb-20">
            <h2 className="text-xl font-bold mb-4 tracking-tight">Imóveis semelhantes</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {semelhantes.map((p) => (
                <PropertyCard key={p.id || p.numeric_id} p={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CTA fixo mobile */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-line p-3 flex gap-2 md:hidden">
        <a href={`tel:${tel}`} className="btn btn-ghost flex-1 !py-3">
          <i className="ph ph-phone"></i> Ligar
        </a>
        <a
          href={`https://wa.me/${wa}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-accent flex-1 !py-3"
        >
          <i className="ph ph-whatsapp-logo"></i> WhatsApp
        </a>
        <a href="#lead-form" className="btn btn-primary flex-1 !py-3">
          <i className="ph ph-chat-circle-text"></i> Mensagem
        </a>
      </div>
    </>
  );
}
