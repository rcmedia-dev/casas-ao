"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";

function nomePreco(valor) {
  const v = parseFloat(String(valor).replace(/\s/g, ""));
  return Number.isFinite(v) ? v.toLocaleString("pt-PT") : "";
}

export default function AnuncioForm({ imovel = null, galeria = [], acao }) {
  const [estado, formAction] = useActionState(acao, null);
  const [campos, setCampos] = useState({
    tipo: imovel?.tipo || "comprar",
    tipologia: imovel?.tipologia || "T1",
    quartos: imovel?.quartos ?? 0,
    wc: imovel?.wc ?? 1,
    area: imovel?.area ?? 0,
    local: imovel?.local || "",
    preco: imovel?.preco ?? "",
    titulo: imovel?.titulo || "",
    descricao: imovel?.descricao || "",
    telefone_contacto: imovel?.telefone_contacto || "",
    conservacao: imovel?.conservacao || "",
    mobiliario: imovel?.mobiliario || "",
  });
  const [previewImg, setPreviewImg] = useState(imovel?.img || "");
  const [extra, setExtra] = useState([]);

  const capaRef = useRef(null);
  const galeriaRef = useRef(null);
  const clearRef = useRef(null);

  const sync = (e) => {
    const { name, value } = e.target;
    setCampos((prev) => ({ ...prev, [name]: value }));
  };

  const rebuildGaleria = (lista) => {
    if (!galeriaRef.current) return;
    if (!lista.length) {
      galeriaRef.current.value = "";
      return;
    }
    const dt = new DataTransfer();
    lista.forEach((x) => dt.items.add(x.file));
    galeriaRef.current.files = dt.files;
  };

  const aplicaCapa = (ficheiros) => {
    if (!ficheiros || !ficheiros.length) return;
    const dt = new DataTransfer();
    dt.items.add(ficheiros[0]);
    if (capaRef.current) capaRef.current.files = dt.files;
    setPreviewImg(URL.createObjectURL(ficheiros[0]));
    if (clearRef.current) clearRef.current.checked = false;
  };

  const limparCapa = () => {
    if (capaRef.current) capaRef.current.value = "";
    if (clearRef.current) clearRef.current.checked = false;
    setPreviewImg("");
  };

  const aplicaGaleria = (ficheiros) => {
    if (!ficheiros || !ficheiros.length) return;
    const novos = [...ficheiros].map((f) => ({ file: f, name: f.name, url: URL.createObjectURL(f) }));
    const lista = [...extra, ...novos];
    setExtra(lista);
    rebuildGaleria(lista);
  };

  const removeGaleria = (i) => {
    URL.revokeObjectURL(extra[i].url);
    const lista = extra.filter((_, n) => n !== i);
    setExtra(lista);
    rebuildGaleria(lista);
  };

  const limparGaleria = () => {
    extra.forEach((x) => URL.revokeObjectURL(x.url));
    setExtra([]);
    if (galeriaRef.current) galeriaRef.current.value = "";
  };

  const onCapaChange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) setPreviewImg(URL.createObjectURL(f));
    else setPreviewImg(imovel?.img || "");
  };

  return (
    <div className="dashboard-form-page">
      <div className="dashboard-page-heading">
        <div>
          <h1 className="dashboard-page-title">
            {imovel ? "Editar anúncio" : "Novo anúncio"}
          </h1>
          <p className="dashboard-form-intro">
            {imovel ? (
              <>
                Estado atual: <span className="font-bold">{imovel.get_estado_display}</span> — podes ajustar os
                dados abaixo.
              </>
            ) : (
              <>
                Preenche as respostas — no painel vais ver o cartão do teu imóvel a ganhar forma. O anúncio entra em
                revisão automática (<span className="font-bold">menos de 24h</span>).
              </>
            )}
          </p>
        </div>
        {imovel && <span className="badge-estado bg-primary/10 text-primary">{imovel.get_estado_display}</span>}
      </div>

      <section className="dashboard-form-grid">
          {/* Formulário */}
          <form
            action={formAction}
            noValidate
            className="dashboard-form-card card p-6 md:p-8"
          >
            {imovel && <input type="hidden" name="id" value={imovel.numeric_id || imovel.id} />}
            {estado?.erro && <div className="text-red-600 text-sm mb-4">{estado.erro}</div>}

            {/* Passo 1: o imóvel */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-md bg-primary text-white grid place-items-center text-sm font-bold">
                  1
                </span>
                <h2 className="text-lg font-bold">Sobre o imóvel</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="small-label" htmlFor="id_tipo">
                    Queres vender ou arrendar?
                  </label>
                  <select
                    name="tipo"
                    id="id_tipo"
                    className="form-input"
                    value={campos.tipo}
                    onChange={sync}
                  >
                    <option value="comprar">Venda</option>
                    <option value="arrendar">Arrendamento</option>
                  </select>
                  <p className="text-xs text-muted mt-1.5">
                    Determina se aparece no catálogo para comprar ou para arrendar.
                  </p>
                </div>
                <div>
                  <label className="small-label" htmlFor="id_tipologia">
                    Que tipologia tem?
                  </label>
                  <select
                    name="tipologia"
                    id="id_tipologia"
                    className="form-input"
                    value={campos.tipologia}
                    onChange={sync}
                  >
                    {["T1", "T2", "T3", "T4", "T5", "T6"].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-muted mt-1.5">O número de assoalhadas, do T1 ao T6.</p>
                </div>
                <div className="grid grid-cols-2 gap-4 md:col-start-1 md:col-span-2">
                  <div>
                    <label className="small-label" htmlFor="id_quartos">
                      Quantos quartos tem?
                    </label>
                    <input
                      type="number"
                      name="quartos"
                      id="id_quartos"
                      min="0"
                      className="form-input"
                      value={campos.quartos}
                      onChange={sync}
                    />
                  </div>
                  <div>
                    <label className="small-label" htmlFor="id_wc">
                      Quantas casas de banho?
                    </label>
                    <input
                      type="number"
                      name="wc"
                      id="id_wc"
                      min="1"
                      className="form-input"
                      value={campos.wc}
                      onChange={sync}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 md:col-start-1 md:col-span-2">
                  <div>
                    <label className="small-label" htmlFor="id_conservacao">
                      Estado de conservação
                    </label>
                    <select
                      name="conservacao"
                      id="id_conservacao"
                      className="form-input"
                      value={campos.conservacao}
                      onChange={sync}
                    >
                      <option value="">Não especificado</option>
                      <option value="novo">Novo</option>
                      <option value="bom">Bom estado</option>
                      <option value="para_reparar">Para reparar</option>
                    </select>
                  </div>
                  <div>
                    <label className="small-label" htmlFor="id_mobiliario">
                      Mobiliário
                    </label>
                    <select
                      name="mobiliario"
                      id="id_mobiliario"
                      className="form-input"
                      value={campos.mobiliario}
                      onChange={sync}
                    >
                      <option value="">Não especificado</option>
                      <option value="mobilado">Mobilado</option>
                      <option value="parcialmente">Parcialmente mobilado</option>
                      <option value="nao_mobilado">Não mobilado</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="small-label" htmlFor="id_area">
                    Qual é a área, em m²?
                  </label>
                  <input
                    type="number"
                    name="area"
                    id="id_area"
                    min="0"
                    className="form-input"
                    value={campos.area}
                    onChange={sync}
                  />
                  <p className="text-xs text-muted mt-1.5">Área útil total do imóvel.</p>
                </div>
              </div>
            </div>

            {/* Passo 2: localização e preço */}
            <div className="mb-8 pt-8 border-t border-line">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-md bg-primary text-white grid place-items-center text-sm font-bold">
                  2
                </span>
                <h2 className="text-lg font-bold">Onde fica e quanto custa</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="small-label" htmlFor="id_local">
                    Onde fica o imóvel?
                  </label>
                  <input
                    type="text"
                    name="local"
                    id="id_local"
                    placeholder="Ex.: Luanda, Talatona"
                    className="form-input"
                    value={campos.local}
                    onChange={sync}
                  />
                  <p className="text-xs text-muted mt-1.5">Cidade e zona que aparece no cartão. Ex.: Luanda, Talatona</p>
                </div>
                <div>
                  <label className="small-label" htmlFor="id_preco">
                    Quanto custa (Kz)?
                  </label>
                  <input
                    type="number"
                    name="preco"
                    id="id_preco"
                    min="0"
                    step="0.01"
                    className="form-input"
                    value={campos.preco}
                    onChange={sync}
                  />
                  {campos.tipo === "arrendar" ? (
                    <p className="text-xs text-muted mt-1.5">Valor mensal do arrendamento.</p>
                  ) : (
                    <p className="text-xs text-muted mt-1.5">Preço total de venda.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Passo 3: aparência e contacto */}
            <div className="pt-8 border-t border-line">
              <div className="flex items-center gap-3 mb-5">
                <span className="w-8 h-8 rounded-md bg-primary text-white grid place-items-center text-sm font-bold">
                  3
                </span>
                <h2 className="text-lg font-bold">Aparência no site</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="small-label" htmlFor="id_titulo">
                    Como se chama o teu anúncio?
                  </label>
                  <input
                    type="text"
                    name="titulo"
                    id="id_titulo"
                    placeholder="Ex.: Apartamento T2 com vista de mar"
                    className="form-input"
                    value={campos.titulo}
                    onChange={sync}
                  />
                  <p className="text-xs text-muted mt-1.5">É o título do cartão. Ex.: Apartamento T2 com vista de mar</p>
                </div>
                <div className="md:col-span-2">
                  <label className="small-label" htmlFor="id_descricao">
                    Como descreves o imóvel?
                  </label>
                  <textarea
                    name="descricao"
                    id="id_descricao"
                    placeholder="Descreve o imóvel, os acabamentos e o que o torna especial."
                    className="form-input min-h-[120px] resize-y"
                    value={campos.descricao}
                    onChange={sync}
                  ></textarea>
                </div>
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <label className="small-label">Tens uma foto de capa?</label>
                    {imovel && imovel.foto_capa && (
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-red-600 transition cursor-pointer">
                        <input
                          type="checkbox"
                          name="foto_capa-clear"
                          id="id_foto_capa-clear"
                          ref={clearRef}
                          className="size-3.5 rounded accent-red-600"
                        />
                        Remover capa atual
                      </label>
                    )}
                  </div>
                  {previewImg ? (
                    <div className="relative rounded-md overflow-hidden border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewImg}
                        alt="Pré-visualização da foto de capa"
                        className="w-full h-56 object-cover block"
                      />
                      <button
                        type="button"
                        onClick={limparCapa}
                        className="absolute top-2.5 right-2.5 z-10 inline-flex items-center justify-center size-8 rounded-md bg-ink/70 text-white hover:bg-red-600 transition"
                      >
                        <i className="ph ph-x text-base"></i>
                      </button>
                      <label
                        htmlFor="id_foto_capa"
                        className="absolute bottom-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 rounded-md bg-ink/70 text-white text-xs font-semibold px-2.5 py-1.5 hover:bg-primary transition cursor-pointer"
                      >
                        <i className="ph ph-arrows-counter-clockwise text-sm"></i> Trocar foto
                      </label>
                    </div>
                  ) : (
                    <label
                      htmlFor="id_foto_capa"
                      className="group flex flex-col items-center justify-center gap-1.5 rounded-md border-2 border-dashed border-line bg-body px-6 py-8 text-center cursor-pointer transition hover:border-primary/60 hover:bg-primary/5"
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.add("!border-primary", "bg-primary/10");
                      }}
                      onDragLeave={(e) => {
                        e.currentTarget.classList.remove("!border-primary", "bg-primary/10");
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.remove("!border-primary", "bg-primary/10");
                        aplicaCapa(e.dataTransfer.files);
                      }}
                    >
                      <span className="grid place-items-center size-11 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition">
                        <i className="ph ph-image text-xl"></i>
                      </span>
                      <span className="text-sm font-bold">Arrasta a capa para aqui, ou clica para escolher</span>
                      <span className="text-xs text-muted">JPG, PNG ou WebP · é a foto principal do teu anúncio</span>
                    </label>
                  )}
                  <input
                    type="file"
                    name="foto_capa"
                    id="id_foto_capa"
                    accept="image/*"
                    ref={capaRef}
                    onChange={onCapaChange}
                    className="hidden"
                  />
                </div>
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <label className="small-label" htmlFor="id_galeria">
                      Tens mais fotos do imóvel?
                    </label>
                    {extra.length > 0 && (
                      <span className="text-xs font-semibold text-primary">
                        <span>{extra.length}</span> nova(s) foto(s)
                      </span>
                    )}
                  </div>
                  <label
                    htmlFor="id_galeria"
                    className="group flex flex-col items-center justify-center gap-1.5 rounded-md border-2 border-dashed border-line bg-body px-6 py-6 text-center cursor-pointer transition hover:border-primary/60 hover:bg-primary/5"
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.add("!border-primary", "bg-primary/10");
                    }}
                    onDragLeave={(e) => {
                      e.currentTarget.classList.remove("!border-primary", "bg-primary/10");
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.remove("!border-primary", "bg-primary/10");
                      aplicaGaleria(e.dataTransfer.files);
                    }}
                  >
                    <span className="grid place-items-center size-10 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition">
                      <i className="ph ph-stack text-xl"></i>
                    </span>
                    <span className="text-sm font-bold">Arrasta várias fotos de uma vez, ou clica para escolher</span>
                    <span className="text-xs text-muted">
                      Aparecem na página do imóvel, na secção &quot;Mais fotos&quot;
                    </span>
                  </label>
                  <input
                    type="file"
                    name="galeria"
                    id="id_galeria"
                    accept="image/*"
                    multiple
                    ref={galeriaRef}
                    onChange={(e) => aplicaGaleria(e.target.files)}
                    className="hidden"
                  />
                  {extra.length > 0 && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex flex-wrap gap-2 flex-1">
                        {extra.map((f, i) => (
                          <div key={f.url} className="relative size-16 rounded-md border border-line overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={f.url} alt={f.name} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeGaleria(i)}
                              className="absolute top-0.5 right-0.5 grid place-items-center size-5 rounded-full bg-ink/70 text-white hover:bg-red-600 transition"
                            >
                              <i className="ph ph-x text-[10px]"></i>
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={limparGaleria}
                        className="self-start text-xs font-semibold text-muted hover:text-red-600 transition"
                      >
                        Limpar novas fotos
                      </button>
                    </div>
                  )}
                  {imovel && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {galeria.length ? (
                        galeria.map((foto, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={foto.id}
                            src={foto.url}
                            alt={`Foto ${i + 1} do imóvel`}
                            className="w-16 h-16 object-cover rounded-md border border-line"
                          />
                        ))
                      ) : (
                        <span className="text-xs text-muted">Ainda não há fotos na galeria deste anúncio.</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="small-label" htmlFor="id_telefone_contacto">
                    Qual é o teu telefone?
                  </label>
                  <input
                    type="text"
                    name="telefone_contacto"
                    id="id_telefone_contacto"
                    placeholder="+244 9xx xxx xxx"
                    className="form-input"
                    value={campos.telefone_contacto}
                    onChange={sync}
                  />
                  <p className="text-xs text-muted mt-1.5">Quem tiver interesse liga para este número.</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-8 pt-6 border-t border-line">
              <button type="submit" className="btn btn-primary">
                {imovel ? "Guardar alterações" : "Publicar e enviar para revisão"}
              </button>
              {!imovel && (
                <button type="submit" name="guardar_rascunho" value="1" className="btn btn-ghost">
                  Guardar como rascunho
                </button>
              )}
              <Link href="/anuncios" className="text-sm font-semibold text-muted hover:text-primary">
                Cancelar
              </Link>
            </div>
          </form>

          {/* Pré-visualização ao vivo do cartão */}
          <aside className="dashboard-form-preview">
            <p className="small-label mb-3">O teu anúncio vai ficar assim</p>
            <article className="p-card">
              <div className="p-card-img">
                {previewImg ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewImg} alt="Foto de capa do anúncio" className="w-full h-full object-cover block" />
                ) : (
                  <div className="w-full h-full grid place-items-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-400">
                    <div className="text-center">
                      <i className="ph ph-image text-4xl"></i>
                      <p className="text-xs mt-1 font-medium">A tua foto de capa vai ficar aqui</p>
                    </div>
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className="p-badge">Pré-visualização</span>
                </div>
              </div>

              <div className="px-5 pt-5 pb-5 flex flex-col flex-grow">
                <div className="p-card-tags">{`Imóvel ${campos.tipologia || "T1"}`}</div>
                <h3 className="p-card-title">{campos.titulo || "O título do teu anúncio"}</h3>
                <p className="p-card-addr">{campos.local || "A localização aparece aqui"}</p>

                <div className="p-features">
                  <div className="p-feature">
                    <i className="ph ph-ruler"></i>{" "}
                    <span>{campos.area ? `${campos.area} m²` : "área —"}</span>
                  </div>
                  <div className="p-feature">
                    <i className="ph ph-bed"></i> <span>{`${Number(campos.quartos) || 0} Quartos`}</span>
                  </div>
                  <div className="p-feature">
                    <i className="ph ph-bathtub"></i> <span>{`${Number(campos.wc) || 0} Banheiros`}</span>
                  </div>
                  <div className="p-feature">
                    <i className="ph ph-house-line"></i> <span>{campos.tipologia || "T1"}</span>
                  </div>
                </div>
              </div>

              <div className="p-card-footer">
                <div className="p-footer-tag">
                  {campos.tipo === "arrendar" ? "Arrendamento" : "Venda"}
                </div>
                <div className="p-footer-price">
                  <span className="amount">Kz {nomePreco(campos.preco) || "0"}</span>
                  <span className="period">{campos.tipo === "arrendar" ? "/ mês" : "/ venda"}</span>
                </div>
              </div>
            </article>

            <div className="mt-4 bg-body border border-line rounded-md p-4 text-sm text-muted">
              <p className="flex items-start gap-2">
                <i className="ph ph-info text-base text-primary mt-0.5"></i>
                Este cartão é o que os interessados vão ver no catálogo; a capa também aparece em destaque na página
                do imóvel, e as fotos extra em &quot;Mais fotos&quot;.
              </p>
            </div>
          </aside>
      </section>
    </div>
  );
}
