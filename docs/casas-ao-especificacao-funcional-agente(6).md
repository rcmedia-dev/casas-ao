# casas.ao --- Especificação funcional para implementação

> **Objectivo:** transformar este documento na referência funcional para
> o agente de codificação que irá implementar a plataforma casas.ao.
>
> **Produto:** marketplace imobiliário angolano que liga pessoas à
> procura de imóveis a proprietários, agentes, imobiliárias e promotores
> imobiliários.

## 1. Visão geral

A casas.ao terá duas grandes componentes:

1.  Funcionalidades para clientes que procuram imóveis.
2.  Ferramentas profissionais para quem trabalha no sector imobiliário.

Este documento organiza os requisitos por módulos. A lista de **Pesquisa
e descoberta de imóveis** está explicitamente identificada como **MVP**
na fonte original. As restantes áreas são o inventário funcional da
plataforma; a fonte não define em que fase cada uma deve ser
implementada.

## 2. Regras para o agente de codificação

1.  Antes de alterar o código, inspeccionar a estrutura do projecto, a
    stack existente, as convenções, os modelos de dados, a autenticação
    e as integrações já implementadas.
2.  Reutilizar a arquitectura, componentes, bibliotecas e padrões
    existentes sempre que possível. Não substituir tecnologias nem
    reestruturar o projecto sem necessidade justificada.
3.  Implementar os requisitos por módulos, mantendo separação clara
    entre interface, lógica de negócio, acesso a dados e integrações.
4.  Não criar funcionalidades fictícias ou apenas visuais: botões,
    formulários, filtros, estados e acções devem funcionar e persistir
    os dados quando aplicável.
5.  Garantir validação dos dados, tratamento de erros, estados de
    carregamento, estados vazios e feedback de sucesso/erro.
6.  Respeitar permissões por tipo de utilizador. Um cliente não deve
    aceder a ferramentas profissionais ou administrativas sem
    autorização.
7.  Não inventar regras de negócio que não estejam definidas neste
    documento. Quando uma decisão for indispensável e não estiver
    especificada, documentar a dúvida e pedir confirmação.
8.  Manter a interface responsiva e considerar telemóveis e ligações
    lentas, requisito expresso para a plataforma.
9.  Criar ou actualizar testes para os fluxos implementados e verificar
    regressões antes de concluir cada módulo.
10. Actualizar este documento ou a documentação técnica do projecto
    quando uma decisão aprovada alterar o comportamento funcional.

### 2.1. Critério de conclusão de uma funcionalidade

Considerar uma funcionalidade concluída apenas quando: - A interface
correspondente está implementada. - As validações necessárias
funcionam. - As permissões de acesso estão aplicadas. - Os dados são
guardados e recuperados correctamente, quando aplicável. - Os estados de
carregamento, vazio e erro estão tratados. - O fluxo foi testado.

------------------------------------------------------------------------

## 3. Pesquisa e descoberta de imóveis

`<mark>`{=html}MVP --- explicitamente indicado na fonte
original`</mark>`{=html}

É uma das áreas centrais da plataforma.

### 3.1. Pesquisa

-   [ ] Pesquisa de imóveis por palavra-chave.
-   [ ] Pesquisa por localização:
    -   [ ] Província.
    -   [ ] Município.
    -   [ ] Distrito ou comuna, quando aplicável.
    -   [ ] Bairro.
    -   [ ] Urbanização ou centralidade.
-   [ ] Pesquisa por tipo de imóvel:
    -   [ ] Moradias.
    -   [ ] Apartamentos.
    -   [ ] Vivendas.
    -   [ ] Terrenos.
    -   [ ] Lojas.
    -   [ ] Escritórios.
    -   [ ] Armazéns.
    -   [ ] Outros imóveis.
-   [ ] Pesquisa por finalidade: comprar, arrendar ou vender.

### 3.2. Filtros

-   [ ] Preço mínimo e máximo.
-   [ ] Tipologia (T1, T2, T3, T4, etc.).
-   [ ] Número de quartos e casas de banho.
-   [ ] Área do imóvel.
-   [ ] Estado de conservação.
-   [ ] Mobiliário.
-   [ ] Estacionamento.
-   [ ] Características e comodidades.

### 3.3. Resultados

-   [ ] Ordenação por mais recentes, preço e relevância.
-   [ ] Visualização dos resultados em grelha ou lista.
-   [ ] Paginação ou carregamento progressivo.
-   [ ] Pesquisa de imóveis no mapa.
-   [ ] Sugestões de pesquisas relacionadas.

------------------------------------------------------------------------

## 4. Página de detalhes do imóvel

Cada imóvel deverá ter uma página própria, com informação completa e
organizada.

### 4.1. Informação do anúncio

-   [ ] Título do anúncio.
-   [ ] Preço em kwanzas (Kz), dólar ou euro.
-   [ ] Identificação da finalidade: venda ou arrendamento.
-   [ ] Galeria de fotografias.
-   [ ] Vídeo de apresentação.
-   [ ] Descrição do imóvel.
-   [ ] Tipo de propriedade.
-   [ ] Número de quartos.
-   [ ] Número de casas de banho.
-   [ ] Área de construção.
-   [ ] Área do terreno.
-   [ ] Localização.
-   [ ] Mapa ou localização aproximada.
-   [ ] Características do imóvel.
-   [ ] Informação sobre água e electricidade.
-   [ ] Informação sobre gerador, inversor ou tanque de água.
-   [ ] Informação sobre acessos, estacionamento e saneamento.

### 4.2. Anunciante e estado

-   [ ] Card do anunciante.
-   [ ] Data de publicação e actualização.
-   [ ] Estado do anúncio: disponível, reservado ou vendido/arrendado.

### 4.3. Contacto e acções

-   [ ] Botão de contacto por telefone.
-   [ ] Botão de contacto por WhatsApp.
-   [ ] Chat para mais informações.
-   [ ] Botão para solicitar uma visita.
-   [ ] Opção para partilhar o anúncio.
-   [ ] Opção para denunciar o anúncio.
-   [ ] Imóveis semelhantes.

------------------------------------------------------------------------

## 5. Conta e funcionalidades para clientes

-   [ ] Registo de utilizador.
-   [ ] Início de sessão.
-   [ ] Recuperação de palavra-passe.
-   [ ] Gestão do perfil pessoal.
-   [ ] Actualização de dados de contacto.
-   [ ] Lista de imóveis favoritos.
-   [ ] Remoção de imóveis dos favoritos.
-   [ ] Histórico de imóveis visualizados.
-   [ ] Histórico de pesquisas.
-   [ ] Pesquisas guardadas.
-   [ ] Alertas de novos imóveis.
-   [ ] Notificações sobre alterações de anúncios favoritos.
-   [ ] Gestão dos pedidos de informação enviados.
-   [ ] Acompanhamento dos pedidos de visita.
-   [ ] Gestão das notificações.
-   [ ] Eliminação ou desactivação da conta.

------------------------------------------------------------------------

## 6. Publicação e gestão de imóveis

Esta área permite que proprietários e profissionais publiquem e
administrem os seus anúncios.

### 6.1. Criação e publicação

-   [ ] Formulário de publicação de imóveis.
-   [ ] Selecção do tipo de imóvel.
-   [ ] Selecção da finalidade.
-   [ ] Preenchimento de características.
-   [ ] Definição do preço.
-   [ ] Inserção da localização.
-   [ ] Carregamento de fotografias.
-   [ ] Reorganização das fotografias.
-   [ ] Definição de fotografia principal.
-   [ ] Carregamento de vídeos.
-   [ ] Pré-visualização do anúncio.
-   [ ] Guardar anúncio como rascunho.
-   [ ] Publicar anúncio.

### 6.2. Gestão do anúncio

-   [ ] Editar anúncio.
-   [ ] Duplicar anúncio.
-   [ ] Desactivar anúncio.
-   [ ] Eliminar anúncio.
-   [ ] Marcar imóvel como reservado.
-   [ ] Marcar imóvel como vendido ou arrendado.
-   [ ] Renovar ou prolongar anúncio.
-   [ ] Consultar estado de aprovação.
-   [ ] Receber notificações sobre anúncios.
-   [ ] Consultar histórico de alterações.

------------------------------------------------------------------------

## 7. Área profissional --- agentes e imobiliárias

Esta será uma das principais vantagens competitivas da casas.ao:
oferecer ferramentas de trabalho aos profissionais imobiliários.

### 7.1. Registo e perfil profissional

-   [ ] Registo de agentes imobiliários.
-   [ ] Registo de imobiliárias.
-   [ ] Perfil profissional.
-   [ ] Página pública da agência.
-   [ ] Logótipo e identidade da agência.
-   [ ] Descrição da empresa.
-   [ ] Morada e contactos.
-   [ ] Identificação dos agentes associados.

### 7.2. Gestão de imóveis e anúncios

-   [ ] Gestão de carteira de imóveis.
-   [ ] Gestão de anúncios activos.
-   [ ] Gestão de anúncios pendentes.
-   [ ] Gestão de anúncios expirados.
-   [ ] Acompanhamento dos anúncios.

### 7.3. Gestão de contactos e equipa

-   [ ] Gestão dos contactos recebidos.
-   [ ] Gestão dos potenciais clientes (leads).
-   [ ] Classificação de leads por estado.
-   [ ] Histórico de interacções.
-   [ ] Notas internas sobre clientes.
-   [ ] Atribuição de leads a agentes.
-   [ ] Gestão de equipa.
-   [ ] Relatórios de desempenho.
-   [ ] Gestão de pedidos de visita.

------------------------------------------------------------------------

## 8. CRM imobiliário

O CRM será um dos módulos mais importantes para aumentar o valor da
plataforma junto das imobiliárias.

### 8.1. Contactos e clientes

-   [ ] Registo automático de leads provenientes dos anúncios.
-   [ ] Base de dados de clientes.
-   [ ] Perfil individual de cada contacto.
-   [ ] Classificação dos clientes por interesse.
-   [ ] Gestão de compradores.
-   [ ] Gestão de arrendatários.
-   [ ] Gestão de proprietários.
-   [ ] Gestão de potenciais vendedores.
-   [ ] Registo de imóveis pretendidos pelos clientes.

### 8.2. Pipeline comercial

-   [ ] Pipeline comercial.
-   [ ] Estados de acompanhamento:
    -   [ ] Novo contacto.
    -   [ ] Contactado.
    -   [ ] Em negociação.
    -   [ ] Visita agendada.
    -   [ ] Proposta apresentada.
    -   [ ] Negócio concluído.
    -   [ ] Perdido.

### 8.3. Actividade e oportunidades

-   [ ] Atribuição de clientes a consultores.
-   [ ] Histórico de chamadas e contactos.
-   [ ] Registo de reuniões.
-   [ ] Lembretes de acompanhamento.
-   [ ] Tarefas comerciais.
-   [ ] Notas privadas.
-   [ ] Relatórios de conversão.
-   [ ] Exportação de contactos autorizados.
-   [ ] Gestão de oportunidades comerciais.

------------------------------------------------------------------------

## 9. Contactos, comunicação e visitas

-   [ ] Chat para comunicação pontual e pedido de informações.
-   [ ] Contacto directo com anunciante.
-   [ ] Integração com WhatsApp.
-   [ ] Botão de chamada telefónica.
-   [ ] Registo de leads.
-   [ ] Notificações de novos contactos.
-   [ ] Pedido de agendamento de visita.
-   [ ] Confirmação ou rejeição de visitas.
-   [ ] Proposta de datas alternativas.
-   [ ] Histórico de visitas.
-   [ ] Calendário de visitas.
-   [ ] Lembretes automáticos.
-   [ ] Comunicação entre cliente e profissional.
-   [ ] Caixa de entrada profissional.

------------------------------------------------------------------------

## 10. Painel administrativo

A equipa da casas.ao precisará de uma área privada para administrar a
plataforma.

### 10.1. Visão geral e gestão

-   [ ] Dashboard geral.
-   [ ] Gestão de utilizadores.
-   [ ] Gestão de proprietários.
-   [ ] Gestão de agentes.
-   [ ] Gestão de imobiliárias.
-   [ ] Gestão de imóveis.
-   [ ] Aprovação e rejeição de anúncios.
-   [ ] Edição e remoção de anúncios.
-   [ ] Gestão de denúncias.
-   [ ] Gestão de conteúdos.

### 10.2. Configuração da plataforma

-   [ ] Gestão das localizações.
-   [ ] Gestão dos tipos de imóveis.
-   [ ] Gestão dos filtros.
-   [ ] Gestão de anúncios destacados.
-   [ ] Gestão de planos e subscrições.
-   [ ] Gestão de pagamentos.
-   [ ] Gestão de permissões.
-   [ ] Gestão de administradores.
-   [ ] Registo de actividades.
-   [ ] Relatórios operacionais.

------------------------------------------------------------------------

## 11. Monetização e funcionalidades comerciais

A casas.ao deve ter várias fontes potenciais de receita.

-   [ ] Publicação gratuita limitada.
-   [ ] Planos pagos para profissionais.
-   [ ] Planos para imobiliárias.
-   [ ] Anúncios destacados.
-   [ ] Imóveis em destaque na página inicial.
-   [ ] Destaque nos resultados de pesquisa.
-   [ ] Subscrições mensais e anuais.
-   [ ] Gestão de pagamentos.
-   [ ] Histórico de pagamentos.
-   [ ] Facturação e comprovativos.
-   [ ] Gestão de campanhas promocionais.
-   [ ] Cupons e descontos.

------------------------------------------------------------------------

## 12. Website, SEO e experiência digital

### 12.1. Páginas do website

-   [ ] Página inicial.
-   [ ] Página de comprar imóveis.
-   [ ] Página de arrendar imóveis.
-   [ ] Página de imóveis novos.
-   [ ] Página de agências.
-   [ ] Página de detalhes do imóvel.
-   [ ] Página de publicação de imóveis.
-   [ ] Área pessoal do utilizador.
-   [ ] Área profissional.
-   [ ] Página de contacto.
-   [ ] Página sobre nós.
-   [ ] Centro de ajuda.
-   [ ] Perguntas frequentes.
-   [ ] Termos e condições.
-   [ ] Política de privacidade.

### 12.2. SEO e experiência

-   [ ] Páginas indexáveis nos motores de pesquisa.
-   [ ] URLs amigáveis.
-   [ ] Metadados e dados estruturados para imóveis.
-   [ ] Partilha nas redes sociais.
-   [ ] Design responsivo.
-   [ ] Optimização para telemóveis e ligações lentas.

------------------------------------------------------------------------

## 13. Dependências e decisões por definir

A fonte funcional não especifica as decisões abaixo. O agente não deve
inventar respostas; deve identificar os pontos que bloqueiam a
implementação e solicitar decisão.

-   [ ] Stack tecnológica e arquitectura final, caso ainda não estejam
    definidas no projecto.
-   [ ] Tipos de conta e permissões exactas de cada perfil.
-   [ ] Processo de verificação de proprietários, agentes e
    imobiliárias.
-   [ ] Regras de aprovação e moderação dos anúncios.
-   [ ] Limites da publicação gratuita e conteúdo de cada plano pago.
-   [ ] Provedor e fluxo de pagamentos.
-   [ ] Regras de facturação e comprovativos.
-   [ ] Regras de expiração, renovação e destaque dos anúncios.
-   [ ] Provedor de mapas e precisão da localização apresentada.
-   [ ] Provedor de armazenamento de fotografias e vídeos.
-   [ ] Canais e regras de envio de notificações.
-   [ ] Regras de retenção, exportação e eliminação de dados.
-   [ ] Regras de privacidade e consentimento para contactos e leads.

## 14. Orientação de execução

1.  Começar por auditar o projecto existente e mapear o que já está
    implementado.
2.  Comparar o estado actual com os requisitos deste documento.
3.  Apresentar uma lista de funcionalidades existentes, incompletas e em
    falta.
4.  Implementar primeiro o âmbito MVP explicitamente identificado na
    secção 3, respeitando as dependências técnicas e funcionais.
5.  Propor uma sequência de implementação para os restantes módulos, sem
    os classificar arbitrariamente como MVP.
6.  Implementar cada módulo em etapas pequenas e verificáveis.
7.  No final de cada etapa, apresentar ficheiros alterados,
    funcionalidades concluídas, testes executados, limitações e decisões
    pendentes.

## 15. Nota sobre a origem e fidelidade dos requisitos

Este documento foi estruturado a partir do ficheiro **"Funcionalidades
da casas.pdf"**. A organização e a redacção foram normalizadas para
facilitar a implementação, mantendo o conteúdo funcional da fonte. Não
foram acrescentadas regras de negócio como se fossem requisitos
aprovados. As decisões em falta estão reunidas na secção 13.
