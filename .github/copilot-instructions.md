# Instruções de UI Casas.ao

Antes de criar ou alterar uma página, componente ou estilo visual em `app/`, `src/components/` ou nos protótipos HTML, leia `DESIGN_SYSTEM.md` na raiz do repositório.

- Trate `DESIGN_SYSTEM.md` como a especificação de produto e `app/globals.css` como a implementação dos tokens e componentes da aplicação Next.js.
- Inspecione e reutilize componentes e padrões existentes antes de criar variantes locais.
- Não introduza cores hexadecimais diretamente em componentes; use os tokens partilhados.
- Mantenha as cores da marca: primária `#005fb8`, secundária `#f57025`, contraste claro `#004898` e realce em fundo escuro `#0795d6`.
- Não carregue outra fonte na página: use a fonte global definida em `app/layout.jsx`.
- Preserve responsividade, foco visível, nomes acessíveis em controlos de ícone e suporte a `prefers-reduced-motion`.
- Se a tarefa exigir uma mudança de sistema (tokens, tipografia ou componentes globais), atualize a implementação partilhada e `DESIGN_SYSTEM.md`; não resolva a divergência com CSS isolado.