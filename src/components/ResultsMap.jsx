/* Mapa de resultados com pins de preço (espec. funcional §3.3). Leaflet lazy (sem SSR). */
"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

function precoCompacto(valor) {
  const v = Number(valor) || 0;
  if (v >= 1_000_000) {
    const m = (v / 1_000_000).toFixed(1).replace(".0", "");
    return `${m}M`;
  }
  if (v >= 1_000) return `${Math.round(v / 1_000)}k`;
  return String(v);
}

export default function ResultsMap({ imoveis = [], altura = 480 }) {
  const ref = useRef(null);
  const comCoords = imoveis.filter((p) => p.lat != null && p.lng != null);

  useEffect(() => {
    let kk = true;
    let map = null;
    import("leaflet").then(({ default: L }) => {
      if (!kk || !ref.current || comCoords.length === 0) return;
      map = L.map(ref.current, { scrollWheelZoom: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const bounds = [];
      for (const p of comCoords) {
        const icon = L.divIcon({
          className: "pin-preco",
          html: `<span>${precoCompacto(p.preco)}</span>`,
          iconSize: null,
        });
        const marker = L.marker([p.lat, p.lng], { icon, title: p.titulo }).addTo(map);
        marker.bindPopup(
          `<strong>${p.titulo || "Imóvel"}</strong><br/>${p.local || ""}<br/>
           <a href="/imovel/${p.id}" style="color:var(--color-primary-light);font-weight:600">Ver anúncio</a>`
        );
        bounds.push([p.lat, p.lng]);
      }
      if (bounds.length === 1) {
        map.setView(bounds[0], 14);
      } else {
        map.fitBounds(bounds, { padding: [40, 40] });
      }
      setTimeout(() => { if (kk && map) map.invalidateSize(); }, 250);
      setTimeout(() => { if (kk && map) map.invalidateSize(); }, 700);
    });
    return () => {
      kk = false;
      if (map) map.remove();
      map = null;
    };
  }, [JSON.stringify(comCoords.map((p) => [p.id, p.lat, p.lng]))]);

  if (comCoords.length === 0) {
    return (
      <div className="text-center py-16 px-6 bg-white border border-dashed border-line rounded-md text-muted" style={{ minHeight: altura / 2 }}>
        <i className="ph ph-map-trifold text-3xl block mx-auto mb-2"></i>
        <p>Sem coordenadas disponíveis para os resultados nesta página.</p>
        <p className="text-xs mt-1">As localizações vão sendo geocodificadas automaticamente.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div ref={ref} className="rounded-md border border-line overflow-hidden z-0" style={{ height: altura }} role="application" aria-label="Mapa de resultados" />
      <div className="absolute bottom-3 left-3 bg-white/95 border border-line rounded-md px-3 py-1.5 text-xs font-semibold z-[500]">
        {comCoords.length} imóveis no mapa
        {imoveis.length > comCoords.length && ` · ${imoveis.length - comCoords.length} sem localização precisa`}
      </div>
    </div>
  );
}
