/* Ligação "Anunciar" alinhada com a autenticação: autenticado → /anunciar, senão → /entrar */
"use client";
import { useEffect, useState } from "react";
import { isAuthed } from "../auth";

export default function AnunciarLink({ className, children, hrefLogin = "/entrar", hrefAnunciar = "/anunciar" }) {
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthed());
  }, []);

  return (
    <a className={className} href={authed ? hrefAnunciar : hrefLogin}>
      {children}
    </a>
  );
}
