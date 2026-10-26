/* Mapa real (Leaflet + OpenStreetMap). Import lazy porque o Leaflet não corre em SSR. */
"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export default function MapView({ lat, lng, label, style }) {
  const ref = useRef(null);

  useEffect(() => {
    let kk = true;
    let map = null;
    import("leaflet").then(({ default: L }) => {
      if (!kk || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false }).setView([lat, lng], 14);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      const icon = L.divIcon({
        className: "dmap-marker",
        html: '<span class="mpt"></span>',
        iconSize: [30, 30],
        iconAnchor: [13, 28],
      });
      L.marker([lat, lng], { icon, title: label }).addTo(map).bindPopup(label);
      setTimeout(() => { if (kk && map) map.invalidateSize(); }, 250);
      setTimeout(() => { if (kk && map) map.invalidateSize(); }, 700);
    });
    return () => {
      kk = false;
      if (map) map.remove();
      map = null;
    };
  }, [lat, lng, label]);

  return <div ref={ref} className="dmap-live" style={style || { height: 280 }} role="application" aria-label={"Mapa de " + label} />;
}
