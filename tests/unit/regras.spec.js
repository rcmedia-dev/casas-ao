import { describe, test, expect } from "vitest";
import {
  normalizarEstadoImovel,
  normalizarPapel,
  podeTransicionar,
  validarSubmissaoImovel,
  normalizarEstadoLead,
  podeTransicionarLead,
  conflitaVisita,
  validarJanelaVisita,
  normalizarTelefone,
} from "../../src/lib/regras.js";

describe("estados do imóvel", () => {
  test("inativo legado normaliza para pausado", () => {
    expect(normalizarEstadoImovel("inativo")).toBe("pausado");
    expect(normalizarEstadoImovel("publicado")).toBe("publicado");
    expect(normalizarEstadoImovel("lixo")).toBe("publicado");
  });
  test("transições dono vs moderação", () => {
    expect(podeTransicionar("rascunho", "em_revisao", false)).toBe(true);
    expect(podeTransicionar("rascunho", "publicado", false)).toBe(false);
    expect(podeTransicionar("em_revisao", "publicado", true)).toBe(true);
    expect(podeTransicionar("em_revisao", "rejeitado", true)).toBe(true);
    expect(podeTransicionar("publicado", "pausado", false)).toBe(true);
  });
});

describe("papéis", () => {
  test("papel explícito vence; is_superuser é administrador", () => {
    expect(normalizarPapel({ papel: "moderador" })).toBe("moderador");
    expect(normalizarPapel({ is_superuser: true })).toBe("administrador");
    expect(normalizarPapel({ tipo: "anunciante" })).toBe("anunciante");
    expect(normalizarPapel({})).toBe("comprador");
  });
});

describe("validação de submissão (F01)", () => {
  test("anúncio completo passa", () => {
    const erros = validarSubmissaoImovel(
      { preco: 100000, titulo: "T2", descricao: "x".repeat(130), foto_capa: "capa" },
      { fotos: 3, contacto: "923000000" }
    );
    expect(erros).toEqual([]);
  });
  test("falha sem preço, descrição curta e poucas fotos", () => {
    const erros = validarSubmissaoImovel({ preco: 0, titulo: "", descricao: "curto" }, { fotos: 0, contacto: "" });
    expect(erros.length).toBeGreaterThanOrEqual(3);
  });
});

describe("leads (F03)", () => {
  test("tratado legado vira contactado; novo é novo", () => {
    expect(normalizarEstadoLead({ tratado: true })).toBe("contactado");
    expect(normalizarEstadoLead({ tratado: false })).toBe("novo");
    expect(normalizarEstadoLead({ estado: "visita_marcada" })).toBe("visita_marcada");
  });
  test("transições válidas e inválidas", () => {
    expect(podeTransicionarLead("novo", "contactado")).toBe(true);
    expect(podeTransicionarLead("novo", "ganho")).toBe(false);
    expect(podeTransicionarLead("negociacao", "ganho")).toBe(true);
  });
  test("telefone normalizado para dedupe", () => {
    expect(normalizarTelefone("+244 923 111 222")).toBe("923111222");
    expect(normalizarTelefone("923111222")).toBe("923111222");
  });
});

describe("visitas (F05)", () => {
  test("deteta sobreposição no mesmo imóvel/agente", () => {
    const existentes = [{ $id: "1", estado: "confirmada", inicio: "2026-12-20T10:00:00Z", fim: "2026-12-20T11:00:00Z" }];
    expect(conflitaVisita(existentes, "2026-12-20T10:30:00Z", "2026-12-20T11:30:00Z")).toBe(true);
    expect(conflitaVisita(existentes, "2026-12-20T12:00:00Z", "2026-12-20T13:00:00Z")).toBe(false);
    expect(conflitaVisita(existentes, "2026-12-20T10:30:00Z", "2026-12-20T11:30:00Z", "1")).toBe(false);
  });
  test("janela 2h–30 dias", () => {
    const agora = new Date("2026-12-14T10:00:00Z");
    expect(validarJanelaVisita("2026-12-14T11:00:00Z", "2026-12-14T12:00:00Z", agora)).toMatch(/antecedência/);
    expect(validarJanelaVisita("2026-12-15T10:00:00Z", "2026-12-15T11:00:00Z", agora)).toBeNull();
    expect(validarJanelaVisita("2027-02-01T10:00:00Z", "2027-02-01T11:00:00Z", agora)).toMatch(/30 dias/);
  });
});
