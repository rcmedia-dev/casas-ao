# HOME-05 — Hero com slider

## Requisito (v1.1)
v1.1 §6.2: hero com slider de 3 mensagens, autoplay controlado e fallback de imagem.

## Contrato
- 3 slides configuráveis; conteúdo dos slides 2 e 3 vem de config (ADR-002).
- Autoplay 6–8s; pausa em hover/foco/interação; botão visível de pausa (alterna rótulo acessível).
- `prefers-reduced-motion: reduce` → sem autoplay, transição instantânea.
- Setas/pontos são `<button>` com rótulos; contador `aria-live="polite"` só em navegação manual (não em autoplay).
- Slide 1 `fetchpriority="high"`; restantes `loading="lazy"`.
- Falha de imagem → fundo `--azul-principal`.

## Critérios de aceitação (binários)
- [ ] CA-1: autoplay pára em hover, foco e interação; retoma após.
- [ ] CA-2: botão de pausa alterna estado e rótulo acessível (Pausar/Retomar).
- [ ] CA-3: com reduced-motion, sem autoplay e transição instantânea.
- [ ] CA-4: setas/pontos operáveis por teclado; contador anuncia só em navegação manual.
- [ ] CA-5: imagem falhada → fundo `--azul-principal`, texto legível.

## Testes
- E2E: `tests/e2e/hero.spec.ts` — autoplay, pausa, teclado, reduced-motion (emulação).
- A11y: slider operável por teclado; pausa disponível; 0 critical/serious.
- Visual: regressão dos 3 slides (`tests/visual/hero.spec.ts`).

## Dependências / Gates
- ADR-002 (slides 2/3) e ADR-004 (variante B com mapa) — propostos; até decisão usar variante A.

## Rastreabilidade
v1.1 §6.2 → HOME-05 → E2E + visual → PR
