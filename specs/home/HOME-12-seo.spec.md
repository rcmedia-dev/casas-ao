# HOME-12 — SEO

## Requisito (v1.1)
v1.1 §10: homepage indexável com metadados, canónico, Open Graph e dados estruturados.

## Contrato
- `<title>` único ≤ 60 chars, `meta description` ≤ 160, `link rel="canonical"`.
- OG/Twitter cards com imagem absoluta 1200×630.
- JSON-LD `WebSite` (+ `SearchAction` se pesquisa indexável) válido no Rich Results.
- Uma só `h1`; hierarquia sem saltos; URLs `/comprar` e `/arrendar` canónicas.

## Critérios de aceitação (binários)
- [ ] CA-1: title/description/canonical presentes e dentro dos limites.
- [ ] CA-2: OG/Twitter com imagem absoluta válida.
- [ ] CA-3: JSON-LD valida sem erros no Rich Results Test.
- [ ] CA-4: uma `h1`; sem saltos de heading.
- [ ] CA-5: `robots` + sitemap incluem `/comprar` e `/arrendar`.

## Testes
- SEO lint (`tests/e2e/seo.spec.ts`): title, description, canonical, OG, JSON-LD, h1.
- CI: validação de schema JSON-LD.

## Dependências / Gates
- Copy final de title/description. Nenhum ADR bloqueante.

## Rastreabilidade
v1.1 §10 → HOME-12 → SEO lint → PR
