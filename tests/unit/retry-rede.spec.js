import { describe, test, expect } from "vitest";
import { comRetryTransitorio, isTransientNetworkError } from "../../src/lib/db.js";

function erroRede() {
  const e = new TypeError("fetch failed");
  e.cause = Object.assign(new Error("connect ETIMEDOUT"), { code: "ETIMEDOUT" });
  return e;
}

describe("retry de rede nas leituras do Appwrite", () => {
  test("deteta falhas transitórias e ignora erros reais (404)", () => {
    expect(isTransientNetworkError(erroRede())).toBe(true);
    expect(isTransientNetworkError(Object.assign(new Error("não encontrado"), { code: 404 }))).toBe(false);
  });

  test("repete até conseguir quando a falha é transitória", async () => {
    let tentativas = 0;
    const valor = await comRetryTransitorio(
      async () => {
        tentativas++;
        if (tentativas < 3) throw erroRede();
        return "ok";
      },
      { atrasoBaseMs: 1 }
    );
    expect(valor).toBe("ok");
    expect(tentativas).toBe(3);
  });

  test("não repete erros não transitórios", async () => {
    let chamadas = 0;
    await expect(
      comRetryTransitorio(
        async () => {
          chamadas++;
          throw Object.assign(new Error("não encontrado"), { code: 404 });
        },
        { atrasoBaseMs: 1 }
      )
    ).rejects.toThrow("não encontrado");
    expect(chamadas).toBe(1);
  });

  test("esgotadas as tentativas, o erro nomeia a causa real", async () => {
    await expect(
      comRetryTransitorio(
        async () => {
          throw erroRede();
        },
        { atrasoBaseMs: 1 }
      )
    ).rejects.toThrow(/ETIMEDOUT/);
  });
});
