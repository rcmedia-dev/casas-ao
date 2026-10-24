"use client";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(!localStorage.getItem("ca-consent"));
    } catch {
      setVisible(false);
    }
  }, []);

  function decide(value) {
    try {
      localStorage.setItem("ca-consent", value);
    } catch {
      // segue sem persistência
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label="Consentimento de cookies">
      <p>Usamos cookies para melhorar a tua experiência de busca. Aceitas?</p>
      <div className="pro-actions">
        <Button className="btn-primary" type="button" onClick={() => decide("yes")}>
          Aceitar
        </Button>
        <Button variant="ghost" className="btn-ghost" type="button" onClick={() => decide("no")}>
          Recusar
        </Button>
      </div>
    </div>
  );
}
