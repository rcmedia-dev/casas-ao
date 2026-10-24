"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, visibleFeatures, shouldShowBadge } from "../lib/search.js";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { HeartIcon } from "./icons";

function metricLabel(key, value) {
  if (key === "bedrooms") return value === 1 ? "quarto" : "quartos";
  if (key === "bathrooms") return "WC";
  if (key === "area_m2") return "m²";
  return key;
}

export default function ListingGrid({ listings, emptyHref = "/imoveis" }) {
  const [favs, setFavs] = useState(new Set());
  const [mounted, setMounted] = useState(false);
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    if (!pendingId) return;
    const t = setTimeout(() => setPendingId(null), 2500);
    return () => clearTimeout(t);
  }, [pendingId]);

  useEffect(() => {
    let parsed = new Set();
    try {
      parsed = new Set(JSON.parse(localStorage.getItem("ca-favs") || "[]"));
    } catch {
      parsed = new Set();
    }
    setFavs(parsed);
    setMounted(true);
  }, []);

  function toggleFav(id) {
    const on = !favs.has(id);
    const next = new Set(favs);
    if (on) next.add(id);
    else next.delete(id);
    setFavs(next);
    try {
      localStorage.setItem("ca-favs", JSON.stringify(Array.from(next)));
    } catch {
      // armazenamento indisponível — segue sem persistência
    }
    if (typeof window !== "undefined" && window.dataLayer?.push) {
      window.dataLayer.push({ event: "favorite_toggled", id });
    }
  }

  if (!listings.length) {
    return (
      <p className="prop-note">
        Sem resultados. <a href={emptyHref}>Ver todos</a>.
      </p>
    );
  }

  return (
    <div className="prop-grid" id="propGrid">
      {listings.map((l) => {
        const isRent = l.price.period === "month";
        const fav = favs.has(l.id);
        const feats = visibleFeatures(l.features);
        const hasBadge = shouldShowBadge(l.verification);
        return (
          <article className="prop-card" key={l.id}>
            <div className="prop-img">
              <Image
                src={l.cover_image.url}
                alt={l.cover_image.alt}
                width={l.cover_image.width}
                height={l.cover_image.height}
                sizes="(max-width: 640px) 100vw, 340px"
                loading="lazy"
                className="prop-img-el"
              />
              <Badge className="prop-tag" variant={isRent ? "rent" : "default"}>
                {isRent ? "Arrendamento" : "Venda"}
              </Badge>
              {l.sponsored && <Badge className="prop-tag sponsors" variant="sponsored">Patrocinado</Badge>}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="prop-fav"
                data-fav={l.id}
                aria-pressed={mounted ? fav : undefined}
                aria-label={`Favorito: ${l.title}`}
                onClick={() => toggleFav(l.id)}
              >
                {fav ? <HeartIcon solid /> : <HeartIcon />}
              </Button>
              {hasBadge && <span className="verified-chip">Contacto verificado</span>}
            </div>
            <div className="prop-body">
              <p className="prop-price">{formatPrice(l.price.amount, l.price.period)}</p>
              <h3 className="prop-title">
                <Link href={`/imovel/${l.id}`}>{l.title}</Link>
              </h3>
              <p className="prop-loc">{l.location.label}</p>
              {Object.keys(feats).length > 0 && (
                <div className="prop-stats">
                  {Object.entries(feats).map(([k, v]) => (
                    <span className="prop-st" key={k}>
                      <b>{v}</b>
                      <span>{metricLabel(k, v)}</span>
                    </span>
                  ))}
                </div>
              )}
              <Button asChild className="prop-detail">
                <Link
                  href={`/imovel/${l.id}`}
                  onClick={() => setPendingId(l.id)}
                  className={pendingId === l.id ? "is-pending" : undefined}
                  aria-busy={pendingId === l.id ? "true" : undefined}
                >
                  {pendingId === l.id ? (
                    <>
                      <span className="dots-wave" aria-hidden="true">
                        <i></i>
                        <i></i>
                        <i></i>
                      </span>
                      <span className="sr-only">A abrir detalhes…</span>
                    </>
                  ) : (
                    "Ver detalhes"
                  )}
                </Link>
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
