/* App Shell "nova cara" — sidebar 80px + header de busca + view area.
   Inter + Phosphor Icons; primária azul-vivo com acentos amarelo/laranja. */
"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { readLocalUser, clearLocalUser, tipoNormalizado } from "../../src/auth";
import { apiFetch } from "../../src/clienteApi.js";
import ModalLogin from "./LoginModal";
import ModalAnunciante from "./ModalAnunciante";

const NAV_PAINEL = { href: "/dashboard", icon: "ph ph-chart-pie-slice", label: "Painel", exact: true };
const NAV = [
  { href: "/app", icon: "ph ph-squares-four", label: "Descobrir", exact: true },
  { href: "/blog", icon: "ph ph-newspaper", label: "Blog" },
  { icon: "ph ph-heart", label: "Favoritos", gated: "ver os teus favoritos", dest: "/app/favoritos" },
  { icon: "ph ph-plus-circle", label: "Anunciar", gated: "anunciar imóveis", dest: "/anunciar" },
];;

function iniciais(u) {
  const nome = (u?.nome || u?.email || "").trim();
  const partes = nome.split(/[\s@._-]+/).filter(Boolean);
  if (!partes.length) return "C";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

export default function AppShell({ children }) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loginAsk, setLoginAsk] = useState(false);
  const [acaoAsk, setAcaoAsk] = useState("anunciar imóveis");
  const [anuncianteAsk, setAnuncianteAsk] = useState(false);
  const [sino, setSino] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [menuUser, setMenuUser] = useState(false);

  useEffect(() => {
    const u = readLocalUser();
    setUser(u);
    if (u?.email) {
      apiFetch("/api/notificacoes")
        .then((d) => setNotifs((d.notificacoes || []).map((n) => ({
          id: n.id || n.$id,
          texto: n.mensagem || n.titulo || "Notificação",
          lida: Boolean(n.lida_em),
          ts: n.criado_em ? new Date(n.criado_em).getTime() : Date.now(),
        }))))
        .catch(() => {});
    }
  }, []);
  useEffect(() => {
    const tap = (e) => {
      if (!sino && !menuUser) return;
      if (!e.target.closest?.(".apx-bell") && !e.target.closest?.(".apx-userchip")) { setSino(false); setMenuUser(false); }
    };
    document.addEventListener("click", tap);
    return () => document.removeEventListener("click", tap);
  }, [sino, menuUser]);

  const nLidas = notifs.filter((n) => !n.lida).length;
  async function marcarLidas() {
    const porMarcar = notifs.filter((n) => !n.lida);
    setNotifs(notifs.map((n) => ({ ...n, lida: true })));
    for (const n of porMarcar) {
      try { await apiFetch("/api/notificacoes", { method: "POST", body: { id: n.id } }); } catch {}
    }
  }
  function sair() {
    setMenuUser(false);
    clearLocalUser();
    setUser(null);
    setNotifs([]);
    router.push("/app");
  }

  function pedir(item) {
    const u = readLocalUser();
    if (!u) { setAcaoAsk(item.gated); setLoginAsk(true); return; }
    /* comprador/arrendador a tentar anunciar → modal "torna-te anunciante" */
    if (item.gated === "anunciar imóveis" && tipoNormalizado(u.tipo) !== "anunciante") { setAnuncianteAsk(true); return; }
    router.push(item.dest);
  }

  const onNav = (item) => (item.href ? pathname === item.href || (!item.exact && pathname.startsWith(item.href + "/")) : false);

  return (
    <div className="apx">
      <aside className="apx-side">
        <Link href="/app" className="apx-logo" title="casas.ao — Início" aria-label="casas.ao — Início">
          <i className="ph-fill ph-house-line" aria-hidden="true"></i>
        </Link>
        <ul className="apx-nav">
          {(user ? [NAV_PAINEL, ...NAV] : NAV).map((item) => (
            <li key={item.label} className={onNav(item) ? "on" : ""} title={item.label}>
              {item.href ? (
                <Link href={item.href} aria-label={item.label} aria-current={onNav(item) ? "page" : undefined}>
                  <i className={item.icon} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </Link>
              ) : (
                <button type="button" aria-label={item.label} onClick={() => pedir(item)}>
                  <i className={item.icon} aria-hidden="true"></i>
                  <span>{item.label}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
        {user && (
          <Link className="apx-user" href="/dashboard?tab=conta" title="Configurações" aria-label="Configurações">
            <span className="dash-avatar">{iniciais(user)}</span>
          </Link>
        )}
      </aside>

      <div className="apx-main">
        <header className="apx-top">
          <div className="header-actions">
            {user ? (
              <>
                <div className="apx-bell">
                  <button
                    className="apx-bell-btn"
                    type="button"
                    aria-expanded={sino}
                    aria-label={sino ? "Fechar notificações" : "Notificações"}
                    onClick={() => { setSino(!sino); setMenuUser(false); }}
                  >
                    <i className="ph ph-bell" aria-hidden="true"></i>
                    {nLidas > 0 && <span className="apx-bell-badge" aria-label={`${nLidas} novas`}>{nLidas}</span>}
                  </button>
                  {sino && (
                    <div className="apx-bell-painel" role="dialog" aria-label="Notificações">
                      <div className="apx-bell-topo">
                        <b>Notificações</b>
                        <button type="button" onClick={marcarLidas}>Marcar lidas</button>
                      </div>
                      {notifs.length === 0 ? (
                        <p className="apx-bell-vazio">Sem notificações novas.</p>
                      ) : (
                        <ul className="apx-bell-lista">
                          {notifs.map((n) => (
                            <li key={n.id} className={n.lida ? "" : "nova"}>
                              <span>{n.texto}</span>
                              <time>{new Date(n.ts).toLocaleDateString("pt-PT", { day: "numeric", month: "short" })}</time>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
                <div className="apx-userchip">
                  <button
                    className="apx-userchip-btn"
                    type="button"
                    aria-expanded={menuUser}
                    aria-haspopup="menu"
                    onClick={() => { setMenuUser(!menuUser); setSino(false); }}
                  >
                    <span className="dash-avatar">{iniciais(user)}</span>
                    <span className="apx-userchip-nome">{(user.nome || "Utilizador").split(/\s+/)[0]}</span>
                    <i className="ph ph-caret-down" aria-hidden="true"></i>
                  </button>
                  {menuUser && (
                    <div className="apx-userchip-pan" role="menu">
                      <div className="apx-userchip-info">
                        <b>{user.nome || "Utilizador"}</b>
                        <span>{user.email}</span>
                      </div>
                      <Link className="apx-userchip-item" href="/dashboard?tab=conta" role="menuitem" onClick={() => setMenuUser(false)}>
                        <i className="ph ph-gear" aria-hidden="true"></i> Configurações
                      </Link>
                      <button className="apx-userchip-item" type="button" role="menuitem" onClick={sair}>
                        <i className="ph ph-sign-out" aria-hidden="true"></i> Sair
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link className="apx-bout apx-bout-nb" href="/entrar">Entrar</Link>
                <Link className="apx-btn" href="/criar-conta">Criar conta</Link>
              </>
            )}
          </div>
        </header>
        {children}
        <ModalLogin aberto={loginAsk} fechar={() => setLoginAsk(false)} acao={acaoAsk} />
        <ModalAnunciante aberto={anuncianteAsk} fechar={() => setAnuncianteAsk(false)} />
      </div>
    </div>
  );
}
