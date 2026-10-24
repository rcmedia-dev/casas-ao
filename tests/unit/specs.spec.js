import { describe, test, expect } from "vitest";
import { toApiQuery, formatPrice, visibleFeatures, shouldShowBadge, trackEvent } from "../../src/lib/search.js";

describe("HOME-04 — tradução URL → API (§3.3 do doc)", () => {
  test.each([
    ["/comprar?localizacao=luanda&categoria=moradia&preco_max=80000000",
     "transaction_type=sale&location_id=luanda&category=moradia&price_max=80000000"],
    ["/arrendar?preco_max=500000", "transaction_type=rent&price_max=500000"],
    ["/comprar", "transaction_type=sale"],
  ])("traduz %s → %s", (url, esperado) => {
    expect(toApiQuery(url)).toBe(esperado);
  });
});

describe("HOME-15 — rota unificada /imoveis", () => {
  test.each([
    ["/imoveis?transacao=comprar&categoria=moradia", "transaction_type=sale&category=moradia"],
    ["/imoveis?transacao=arrendar&preco_max=500000", "transaction_type=rent&price_max=500000"],
    ["/imoveis?localizacao=luanda", "location_id=luanda"],
    ["/imoveis", ""],
  ])("traduz %s → %s", (url, esperado) => {
    expect(toApiQuery(url)).toBe(esperado);
  });
});

describe("HOME-07 — preço e métricas", () => {
  test("formatação pt-AO total vs mensal", () => {
    expect(formatPrice(120000000, "total")).toMatch(/120.*000.*000.*Kz/);
    expect(formatPrice(350000, "month")).toMatch(/350.*000.*Kz\/mês/);
  });
  test("desconhecido nunca é 0 (v1.1 §6.5/§9)", () => {
    expect(visibleFeatures({ bedrooms: null, bathrooms: 0, area_m2: undefined })).toEqual({});
    expect(visibleFeatures({ bedrooms: 3, bathrooms: 2, area_m2: 150 })).toEqual({ bedrooms: 3, bathrooms: 2, area_m2: 150 });
  });
});

describe("HOME-08 — selo condicionado", () => {
  test.each([
    [{ badge: false }, true, false],
    [{ badge: true }, true, false],
    [{ badge: true, level: "contact_verified" }, true, true],
    [{ badge: true, level: "document_verified" }, true, true],
    [{ badge: true, level: "contact_verified" }, false, false],
  ])("badge %o (flag=%s) → %s", (v, flag, esperado) => {
    expect(shouldShowBadge(v, flag)).toBe(esperado);
  });
});

describe("HOME-13 — analítica com consentimento", () => {
  test("sem consentimento descarta; com consentimento remove PII", () => {
    expect(trackEvent([], "search_submitted", { transaction_type: "sale" }, false)).toEqual([]);
    const q = trackEvent([], "listing_clicked", { id: "lst_x", email: "a@b.c", sponsored: false }, true);
    expect(q[0]).not.toHaveProperty("email");
    expect(q[0]).toMatchObject({ event: "listing_clicked", id: "lst_x" });
  });
});
