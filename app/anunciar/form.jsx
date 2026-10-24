/* Anunciar imóvel — form real que grava em localStorage (anúncio do anunciante logado); suporta ?editar=id */
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { readLocalUser } from "../../src/auth";
import { addAnuncio, updateAnuncio, readMeusAnuncios } from "../../src/anuncios";
import { locations, categories } from "../../src/data.js";

const TITULO_PAGINA = (editar, ini) => (editar ? "Editar anúncio" : "Anunciar imóvel");

export default function AnunciarForm({ editarId = "" }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [grv, setGrv] = useState(false);
  const editar = Boolean(editarId);
  const [ini, setIni] = useState({});

  useEffect(() => {
    const u = readLocalUser();
    if (!u) {
      router.replace("/entrar");
      return;
    }
    setUser(u);
    if (editar) {
      const a = readMeusAnuncios(u.email).find((x) => x.id === editarId);
      if (!a) {
        router.replace("/dashboard");
        return;
      }
      setIni(a);
    }
  }, [router, editar, editarId]); // eslint-disable-line react-hooks/exhaustive-deps

  const aoSubmeter = (e) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const dados = Object.fromEntries(d.entries());
    if (editar) updateAnuncio(editarId, user.email, dados);
    else addAnuncio(dados, user.email);
    setGrv(true);
    router.push("/dashboard");
  };

  if (!user || (editar && !ini.id)) return null;
  const t = TITULO_PAGINA(editar, ini);

  return (
    <section className="anoncer" id="anunciar" aria-labelledby="anunciarTitle">
      <div className="container anoncer-in">
        <p className="anoncer-topo">{editar ? "Editar no casas.ao" : "Publicar no casas.ao"}</p>
        <h1 id="anunciarTitle">{t}</h1>
        <p className="anoncer-sub">
          {editar
            ? "Após guardar, o anúncio volta a revisão da equipa antes de voltar a aparecer no portal."
            : "Preenche os dados do imóvel. A equipa revisa e publica — anúncios ficam visíveis depois da verificação do contacto."}
        </p>

        <form className="anoncer-form" onSubmit={aoSubmeter} key={editarId || "novo"}>
          <div className="afrow">
            <div className="afield af2">
              <label htmlFor="fTitulo">Título do anúncio</label>
              <input id="fTitulo" type="text" name="titulo" placeholder="Ex.: Apartamento T3 mobilado no Miramar" maxLength="80" required defaultValue={ini.titulo || ""} />
            </div>
            <div className="afield af2">
              <label htmlFor="fTipo">Tipo de imóvel</label>
              <select id="fTipo" name="tipo" required defaultValue={ini.tipo || "Apartamento"}>
                <option value="Apartamento">Apartamento</option>
                <option value="Vivenda">Vivenda</option>
                <option value="Moradia">Moradia</option>
                <option value="Terreno">Terreno</option>
                <option value="Loja">Loja</option>
                <option value="Escritório">Escritório</option>
                <option value="Quinta">Quinta</option>
              </select>
            </div>
          </div>

          <div className="afrow">
            <div className="afield af2">
              <label htmlFor="fTrans">Transação</label>
              <select id="fTrans" name="transacao" required defaultValue={ini.transacao || "vender"}>
                <option value="vender">Vender</option>
                <option value="arrendar">Arrendar</option>
              </select>
            </div>
            <div className="afield af2">
              <label htmlFor="fPreco">Preço (Kz)</label>
              <input id="fPreco" type="number" name="preco" placeholder="Ex.: 85 000 000" min="0" step="1000" required defaultValue={ini.preco ?? ""} />
            </div>
          </div>

          <div className="afrow">
            <div className="afield af3">
              <label htmlFor="fProv">Província</label>
              <select id="fProv" name="provincia" required defaultValue={ini.provincia || ""}>
                {locations.map((l) => (
                  <option key={l.id} value={l.label.split(",")[0]}>{l.label}</option>
                ))}
              </select>
            </div>
            <div className="afield af3">
              <label htmlFor="fBairro">Bairro</label>
              <input id="fBairro" type="text" name="bairro" placeholder="Ex.: Miramar" maxLength="60" required defaultValue={ini.bairro || ""} />
            </div>
            <div className="afield af3">
              <label htmlFor="fCat">Categoria</label>
              <select id="fCat" name="categoria" defaultValue={ini.categoria || "apartamento"}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="afrow">
            <div className="afield af2">
              <label htmlFor="fQuartos">Quartos</label>
              <input id="fQuartos" type="number" name="quartos" placeholder="0" min="0" max="12" step="1" defaultValue={ini.quartos ?? ""} />
            </div>
            <div className="afield af2">
              <label htmlFor="fArea">Área (m²)</label>
              <input id="fArea" type="number" name="area" placeholder="Ex.: 210" min="0" step="1" defaultValue={ini.area ?? ""} />
            </div>
          </div>

          <div className="afrow">
            <div className="afield af2">
              <label htmlFor="fTel">Telefone de contacto</label>
              <input id="fTel" type="tel" name="telefone" placeholder="+244 9XX XXX XXX" autoComplete="tel" required defaultValue={ini.telefone || ""} />
            </div>
          </div>

          <div className="afield">
            <label htmlFor="fDesc">Descrição</label>
            <textarea id="fDesc" name="descricao" rows="4" placeholder="Fala do imóvel: acabamentos, segurança, vista, garagem…" maxLength="800" required defaultValue={ini.descricao || ""}></textarea>
          </div>

          <div className="anoncer-acoes">
            <button className="anoncer-btn prim" type="submit" disabled={grv}>
              {grv ? "A guardar…" : editar ? "Guardar alterações →" : "Publicar anúncio →"}
            </button>
            <Link className="anoncer-btn" href="/dashboard">Cancelar</Link>
          </div>
          <p className="anoncer-nota">Ao publicar confirmas que és o anunciante legítimo e aceitas os termos do casas.ao. Contactos verificados confiam mais.</p>
        </form>
      </div>
    </section>
  );
}
