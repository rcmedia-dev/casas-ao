"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toggleFavoritoApi, idsFavoritos } from "../favoritos.js";
import { readLocalUser } from "../auth";
import { timesince } from "../lib/tempo";

function formatKz(val) {
  return (Number(val) || 0).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function PropertyCard({ p, isFav = false, variant = "grelha" }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [fav, setFav] = useState(isFav);
  const [authed, setAuthed] = useState(false);
  const id = p.id || String(p.numeric_id);

  useEffect(() => {
    setFav(isFav || idsFavoritos().includes(id));
    setAuthed(Boolean(readLocalUser()));
  }, [id, isFav]);

  const pedirLogin = () => {
    const next = typeof window !== "undefined" ? window.location.pathname + window.location.search : pathname;
    router.push(`/entrar?next=${encodeURIComponent(next)}`);
  };

  const handleToggleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!authed) {
      pedirLogin();
      return;
    }
    try {
      const result = await toggleFavoritoApi(p.numeric_id || id);
      setFav(result);
    } catch (err) {
      if (err.code === "AUTH") {
        setAuthed(false);
        pedirLogin();
      }
    }
  };

  const isRent = p.tipo === "arrendar" || p.price?.period === "month";
  const transacaoLabel = isRent ? "Arrendamento" : "Venda";
  const coverUrl = p.foto_capa || p.img || p.cover_image?.url;
  const preco = p.preco || p.price?.amount || 0;
  const quartos = p.quartos ?? p.features?.bedrooms ?? 0;
  const wc = p.wc ?? p.features?.bathrooms ?? 1;
  const area = p.area ?? p.features?.area_m2 ?? 0;
  const tipologia = p.tipologia || "T2";

  // Features list
  const feats = p.features_list || [];

  const isList = variant === "lista";

  return (
    <article className={`p-card relative ${isList ? "flex flex-row h-44 sm:h-48" : ""}`}>
      <Link href={`/imovel/${id}`} className={`p-card-link ${isList ? "flex flex-row w-full" : ""}`}>
        <div className={`p-card-img ${isList ? "w-40 sm:w-64 flex-shrink-0 rounded-none h-full" : ""}`}>
          {coverUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={coverUrl} alt={p.titulo || p.title} className="w-full h-full object-cover block" />
          ) : (
            <div className="w-full h-full grid place-items-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-400">
              <i className="ph ph-image text-3xl"></i>
            </div>
          )}

          <div className="absolute top-3.5 left-3.5 z-[2] flex flex-col items-start gap-2">
            {(p.destaque || p.sponsored) && (
              <span className="p-badge">
                <i className="ph ph-seal-check"></i> Destaque
              </span>
            )}
            {p.is_novo && <span className="p-badge !bg-accent !text-white">Novo</span>}
          </div>

          {(p.criado_em || p.agent) && !isList && (
            <div className="p-card-overlay">
              <div>
                <i className="ph-fill ph-calendar-blank"></i>
                {p.criado_em ? `Há ${timesince(p.criado_em)}` : "Recentemente"}
              </div>
              <div>
                <i className="ph-fill ph-user"></i> {p.agent?.nome || "Casas.ao"}
              </div>
            </div>
          )}
        </div>

        <div className={`p-card-body ${isList ? "flex-1 min-w-0 flex flex-col justify-between py-3" : ""}`}>
          <div className="p-card-tags">
            {feats.length > 0 ? (
              <>
                {feats.slice(0, 2).map((f, idx) => (
                  <span key={f.id || idx}>
                    {f.name}
                    {idx < Math.min(feats.length, 2) - 1 ? ", " : ""}
                  </span>
                ))}
                {feats.length > 2 && ` +${feats.length - 2}`}
              </>
            ) : (
              tipologia
            )}
          </div>

          <h3 className={`p-card-title ${isList ? "truncate" : ""}`}>{p.titulo || p.title}</h3>
          <p className="p-card-addr">
            <i className="ph ph-map-pin"></i> <span className="truncate">{p.local || p.location?.label}</span>
          </p>

          <div className="p-features">
            <div className="p-feature"><i className="ph ph-ruler"></i> {area} m²</div>
            <div className="p-feature"><i className="ph ph-bed"></i> {quartos} Quartos</div>
            <div className="p-feature"><i className="ph ph-bathtub"></i> {wc} WC</div>
            <div className="p-feature"><i className="ph ph-house-line"></i> {tipologia}</div>
          </div>
        </div>

        <div className={`p-card-footer ${isList ? "flex-col items-end justify-between py-3 pl-0 border-l border-line" : ""}`}>
          <div className="p-footer-tag">{p.transacao_label || transacaoLabel}</div>
          <div className="p-footer-price">
            <span className="amount">Kz {formatKz(preco)}</span>
            {isRent && <span className="period">/ mês</span>}
          </div>
        </div>
      </Link>

      <div className={`absolute top-3.5 z-20 ${isList ? "left-[10.5rem] sm:left-[17.5rem]" : "right-3.5"}`}>
        {authed ? (
          <button
            type="button"
            onClick={handleToggleFav}
            className={`p-fav ${fav ? "is-active" : ""}`}
            title={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          >
            <i className={`${fav ? "ph-fill" : "ph"} ph-heart`}></i>
          </button>
        ) : (
          <button
            type="button"
            onClick={pedirLogin}
            className="p-fav"
            title="Entrar para guardar nos favoritos"
          >
            <i className="ph ph-heart"></i>
          </button>
        )}
      </div>
    </article>
  );
}
