# Design System Casas.ao

Referência para criar e alterar telas e componentes da aplicação Casas.ao. Consultar este documento antes de implementar UI.

## Fontes de verdade

- `app/globals.css` é a fonte dos tokens e componentes usados pela aplicação Next.js. Reutilize as classes e variáveis existentes antes de criar estilos locais.
- `app/layout.jsx` define a tipografia e os ícones carregados pela aplicação.
- `dashboard-user-redesign.html` é a referência visual interativa para o dashboard do utilizador comprador. Os dados nesse ficheiro são demonstrativos.
- `tokens/tokens.css` serve os protótipos HTML legados da raiz. Não o trate como tema da aplicação Next.js nem o altere como parte de uma tarefa localizada.

Se um protótipo divergir dos componentes partilhados da aplicação, preserve os componentes existentes. Uma mudança global de design deve atualizar os tokens partilhados, esta especificação e os testes relevantes, em vez de adicionar overrides isolados.

## Marca e cores

Use os tokens `@theme` de `app/globals.css`; não introduza valores hexadecimais diretamente em JSX ou CSS de componentes.

| Token | Valor | Uso |
| --- | --- | --- |
| `primary` | `#005fb8` | Ação principal, seleção ativa e elementos de marca |
| `primary-dark` | `#004898` | Hover e contraste azul em superfícies claras |
| `primary-deep` | `#003a78` | Estados de azul mais escuro já previstos no tema |
| `primary-light` | `#0795d6` | Realce azul em superfícies escuras; não usar para texto pequeno sobre branco |
| `orange` | `#f57025` | Cor secundária: acentos, marcadores e ícones decorativos |
| `ink` | `#0F172A` | Texto principal |
| `muted` | `#64748B` | Texto secundário |
| `line` | `#E2E8F0` | Bordas e divisores |
| `line-soft` | `#EEF2F7` | Divisores suaves |
| `body` | `#F8FAFC` | Fundo geral claro |
| `footer` | `#0B1526` | Superfície escura existente |

`accent` amarelo é um token legado existente, não a cor secundária da marca. Para novos componentes, use `orange` para a cor secundária. Não use laranja ou `primary-light` como texto pequeno sobre fundo branco; assegure contraste de pelo menos 4.5:1 para texto normal e 3:1 para texto grande e controlos gráficos. Cor nunca deve ser o único indicador de estado.

O dashboard de utilizador mantém a superfície clara, o texto verde-escuro, a sidebar em `primary-dark` e os neutros específicos `dashboard-*` de `app/globals.css`, conforme os protótipos `dashboard-user-redesign.html` e `dashboard-anunciante-redesign.html`. Estes tokens são exclusivos do shell do dashboard; as páginas públicas continuam a usar `body`, `ink`, `muted` e `line`.

## Tipografia

- Use a fonte global carregada em `app/layout.jsx` (Inter). O HTML de referência usa DM Sans, mas novas telas da aplicação não devem carregar uma segunda fonte.
- Texto base: 14–16px, peso 400, line-height aproximado de 1.5.
- Título de página: 26–36px, peso 700–800. Prefira tamanhos responsivos por breakpoint, sem dimensionar a fonte com `vw`.
- Título de secção: 16–20px, peso 700.
- Título de cartão: 13–20px conforme densidade e tipo de cartão.
- Metadados: 11–13px. Evite texto funcional abaixo de 12px; use tamanhos menores apenas para referências auxiliares com contraste adequado.
- Use pesos 400, 500, 600, 700 e 800. Não use letter-spacing negativo.

## Forma e layout

- A direção visual do dashboard é clara, funcional e orientada à leitura: fundo claro, superfícies brancas, bordas discretas e azul para hierarquia e ação.
- Use a escala de espaçamento de 4px; prefira os espaçamentos Tailwind já usados pela aplicação.
- No dashboard de referência, elementos retangulares compactos usam raio de 5px; avatares e controlos circulares usam 50%. Na aplicação, prefira os componentes existentes (`.btn`, `.card`, `.form-input`). Preserve variantes partilhadas, incluindo `.p-card`, sem criar novos raios locais.
- Respeite o contentor `max-w-page` (1240px) e os padrões de layout já usados pelas páginas vizinhas.
- Em ecrãs estreitos, reorganize conteúdo em vez de comprimir colunas; teste a partir de 320px e evite overflow horizontal. Use navegação móvel quando a navegação lateral não couber.
- Não adicione gradientes, sombras fortes ou decoração que reduza a clareza de listas e dados.

## Componentes

Antes de criar um componente, procure uma implementação existente em `src/components/` e em `app/globals.css`.

- Botões: use `.btn` com `.btn-primary`, `.btn-ghost` ou a variante existente apropriada. A ação principal é azul com texto branco; a ação secundária é neutra ou contornada, não um segundo botão laranja sólido.
- Cartões: use `.card` para conteúdo geral e `.p-card` para cartões de imóvel. Mantenha hierarquia clara e não aninhe cartões.
- Formulários: use `.form-label` e `.form-input`, com rótulos persistentes e estados de foco visíveis.
- Badges e estados: reutilize `.badge`, `.badge-estado` e as cores semânticas existentes. Combine cor com texto ou ícone.
- Ícones: use Phosphor, já carregado no layout global (`ph ph-*` e `ph-fill ph-*`). Botões só com ícone precisam de `aria-label` e tooltip quando a ação não for óbvia.
- Imagens de imóveis: use `alt` descritivo quando a imagem informa conteúdo; imagens decorativas usam `alt=""`. Preserve proporção, `object-fit: cover` e dimensões estáveis.

## Interação e acessibilidade

- Estados de foco devem ser visíveis; não remova `outline` sem substituição equivalente.
- Controlos interativos devem ter nome acessível, estado semântico e alvo de toque adequado. Toggles devem refletir o estado com `aria-pressed` quando aplicável.
- Mensagens temporárias usam uma região de estado acessível (`role="status"`, `aria-live="polite"`).
- Respeite `prefers-reduced-motion`; transições devem ser curtas e não bloquear tarefas.
- Valide contraste para texto e controlos, incluindo estados hover, disabled e selecionados.

## Verificação

Ao alterar UI, execute os testes relevantes para a área e, quando aplicável:

- `npm run check:contrast`
- `npm run lint:tokens`
- `npm run build`

Se uma verificação existente falhar por dívida técnica fora da alteração, não esconda nem contorne a falha; reporte-a separadamente.