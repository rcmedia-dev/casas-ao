/**
 * Tradução URL pública → query API (HOME-04, contrato §3.3 do doc).
 * Rota unificada: /imoveis?transacao=comprar|arrendar → transaction_type=sale|rent.
 * /comprar e /arrendar mantêm-se por compatibilidade (URLs antigos partilhados).
 */
export function toApiQuery(publicUrl) {
  const [rawPath, rawQuery = ""] = publicUrl.split("?");
  const params = new URLSearchParams(rawQuery);
  const out = new URLSearchParams();

  if (rawPath.startsWith("/comprar")) out.set("transaction_type", "sale");
  else if (rawPath.startsWith("/arrendar")) out.set("transaction_type", "rent");
  else if (rawPath.startsWith("/imoveis") || rawPath.startsWith("/app")) {
    const t = params.get("transacao");
    if (t === "comprar") {
      out.set("transaction_type", "sale");
      params.delete("transacao");
    } else if (t === "arrendar") {
      out.set("transaction_type", "rent");
      params.delete("transacao");
    }
  }

  const map = { localizacao: "location_id", categoria: "category", preco_max: "price_max", preco_min: "price_min" };
  for (const [pub, api] of Object.entries(map)) {
    const v = params.get(pub);
    if (v !== null && v !== "") out.set(api, v);
  }
  return out.toString();
}

/** Formatação de preço pt-AO (HOME-07 CA-1). Nunca devolve texto livre — sempre número + sufixo. */
export function formatPrice(amount, period = "total") {
  const grouped = new Intl.NumberFormat("pt-AO").format(amount);
  return period === "month" ? `${grouped} Kz/mês` : `${grouped} Kz`;
}

/** Regra v1.1 §6.5/§9: desconhecido é null/omitido — nunca 0 (HOME-07 CA-2). */
export function visibleFeatures(features = {}) {
  const out = {};
  for (const k of ["bedrooms", "bathrooms", "area_m2"]) {
    const v = features[k];
    if (v !== undefined && v !== null && v > 0) out[k] = v;
  }
  return out;
}

/** Selo só com badge + level (HOME-08 CA-1). */
export function shouldShowBadge(verification, verificationEnabled = true) {
  if (!verificationEnabled) return false;
  return verification?.badge === true && Boolean(verification?.level);
}

/** Fila de analítica com consentimento (HOME-13 CA-3/CA-4). */
export function trackEvent(queue, event, payload, consented) {
  if (!consented) return queue; // descarta sem tracking
  const clean = { ...payload };
  for (const pii of ["email", "phone", "telephone", "name"]) delete clean[pii];
  return [...queue, { event, ...clean }];
}
