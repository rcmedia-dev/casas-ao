"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function MapView({ lat, lng, label }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const map = L.map(ref.current, { scrollWheelZoom: false }).setView([lat, lng], 14);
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
    const t = setTimeout(() => map.invalidateSize(), 200);
    return () => {
      clearTimeout(t);
      map.remove();
    };
  }, [lat, lng, label]);

  return <div ref={ref} className="dmap-live" style={{ height: 280 }} role="application" aria-label={"Mapa de " + label} />;
}
