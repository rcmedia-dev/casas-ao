/* Tela "Favoritos" — grid dos imóveis guardados (chave partilhada ca-favs). */
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ImovelCard from "../../../src/components/ImovelCard";
import { FAVORITOS_KEY, idsFavoritos, imoveisFavoritosPor } from "../../../src/favoritos";

export default function FavoritosPage() {
  const [lista, setLista] = useState([]);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    setLista(imoveisFavoritosPor(idsFavoritos()));
    setPronto(true);
  }, []);

  function toggleFav(id) {
    const atuais = new Set(idsFavoritos());
    atuais.delete(id);
    window.localStorage.setItem(FAVORITOS_KEY, JSON.stringify(Array.from(atuais)));
    setLista((prev) => prev.filter((l) => l.id !== id));
  }

  return (
    <div className="apx-fav">
      {lista.length === 0 ? (
        <div className="apx-vazio">
          {pronto && (
            <>
              <i className="ph ph-heart" aria-hidden="true"></i>
              <h2 style={{ fontWeight: 600 }}>Ainda não tens imóveis favoritos</h2>
              <p style={{ marginTop: 8 }}>Clica no coração dos imóveis para os guardar aqui.</p>
              <Link className="apx-btn" href="/app/buscar">Buscar Imóveis</Link>
            </>
          )}
        </div>
      ) : (
        <>
          <h1>Os teus imóveis favoritos</h1>
          <div className="apx-grid">
            {lista.map((l) => (
              <ImovelCard key={l.id} l={l} saved={true} onFav={toggleFav} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
