/* Blog — dados mockados (demo) */
export const BLOG_POSTS = [
  {
    id: "precos-luanda-t3-2026",
    title: "Preços em Luanda recuam 4% no 3.º trimestre",
    excerpt: "O segundo mercado flexibilizou: vendedores vão mais flexíveis na negociação, e os bairros do Eixo viam devolver saldos. Vê os números por zona e o que significa para compradores.",
    category: "Mercado",
    date: "2026-10-18",
    minutes: 6,
    author: "Equipa casas.ao",
    featured: true,
    tags: ["Luanda", "Quartos de relatório"],
    img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900&q=70&auto=format&fit=crop",
  },
  {
    id: "comprar-casa-luanda-passo-a-passo",
    title: "Como comprar casa em Luanda passo a passo (2026)",
    excerpt: "Da procura à escritura: checklist completo — caução, registo, custos notariais e os erros que custam meses aos compradores físicos.",
    category: "Guias",
    date: "2026-10-15",
    minutes: 12,
    author: "Adrião M.",
    tags: ["Luanda", "Escritura", "Caução"],
    img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=70&auto=format&fit=crop",
  },
  {
    id: "credito-habitacao-angola",
    title: "Crédito à habitação em Angola: como funciona na prática",
    excerpt: "Taxas, entrada mínima, garantias e documentação. Um resumo dos bancos juntamente com um simulador dos 15 anos e dos 20 anos.",
    category: "Financiamento",
    date: "2026-10-12",
    minutes: 9,
    author: "Equipa casas.ao",
    tags: ["Crédito", "Bancos"],
    img: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800&q=70&auto=format&fit=crop",
  },
  {
    id: "contrato-arrendamento-angola",
    title: "Contrato de arrendamento: o que não pode faltar",
    excerpt: "Caução, prazo mínimo, reajuste anual e inventário. Cláusulas que evitam litígio e modelos preparados pela zona.",
    category: "Legal",
    date: "2026-10-08",
    minutes: 7,
    author: "Cristina F.",
    tags: ["Arrendamento", "Caução", "Contrato"],
    img: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=70&auto=format&fit=crop",
  },
  {
    id: "talatona-vs-viana",
    title: "Talatona vs. Viana: onde vale mais a pena investir?",
    excerpt: "Comparamos preço por m², custos de infra-estrutura, tempo de deslocação e tendência de valorização nos dois polos de Luanda.",
    category: "Mercado",
    date: "2026-10-05",
    minutes: 8,
    author: "Equipa casas.ao",
    tags: ["Talatona", "Viana", "Investimento"],
    img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=70&auto=format&fit=crop",
  },
  {
    id: "verificar-documentacao-imovel",
    title: "Como verificar a documentação de um imóvel antes de comprar",
    excerpt: "Certidão do registo predial, caderneta predial, fim de obra e a espinha dorsal das despesas. Passo a passo para te aprender a paz.",
    category: "Legal",
    date: "2026-10-01",
    minutes: 6,
    author: "Cristina F.",
    tags: ["Documentação", "Registo predial"],
    img: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=70&auto=format&fit=crop",
  },
  {
    id: "bairros-benguela-crescimento",
    title: "5 bairros de Benguela com crescimento em 2026",
    excerpt: "Baía Azul encabeça a lista, mas há surpresas no interior. Dados de procura com base nas buscas do casas.ao.",
    category: "Dicas",
    date: "2026-09-27",
    minutes: 5,
    author: "Adrião M.",
    tags: ["Benguela", "Baía Azul"],
    img: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=70&auto=format&fit=crop",
  },
];

/* Mais lidos (mock) */
export const BLOG_TOP3 = [
  "comprar-casa-luanda-passo-a-passo",
  "credito-habitacao-angola",
  "talatona-vs-viana",
];

/* Corpo dos artigos (mock) — parágrafos + citação de destaque por post */
export const BLOG_POST_BODY = {
  "precos-luanda-t3-2026": {
    quote: "É o primeiro trimestre em que o comprador dita o ritmo em Luanda — e essa dinâmica tende a continuar até fevereiro.",
    paragraphs: [
      "O segundo mercado flexibilizou: pela primeira vez desde 2022, o preço médio dos anúncios da capital recuou — −4% entre julho e setembro. Os vendedores tornaram-se mais flexíveis na negociação e os bairros do Eixo estão a devolver saldos ao mercado.",
      "A progressão acompanha a entrada de maior oferta no arrendamento — a oferta cresceu 11% no trimestre — e um abrandamento no crédito imobiliário. Para quem compra, é a janela mais favorável em três anos: mais escolha, mais margem de negociação e menos pressão de tempo.",
      "As quedas concentram-se nos bairros com mais anúncios novos: Kilamba (−6,2%), Ingombota (−4,9%) e Maianga (−4,1%). Talatona e a Ilha mantêm preços próximos ao pico, com descontos sobretudo em imóveis sem selo de verificação.",
      "A leitura trimestral: a negociação volta ao centro da transação. Quem entra agora com documentação pronta sai à frente; os restantes esperam contra-ofertas no início de 2027.",
    ],
  },
  "comprar-casa-luanda-passo-a-passo": {
    quote: "O erro mais comum não é pagar caro — é comprar sem verificar a documentação.",
    paragraphs: [
      "Comprar casa em Luanda não precisa de ser blindado a adivinhações. Este passo a passo reúne a ordem certa dos passos: da definição do orçamento à escritura, com os custos que quase ninguém conta à frente.",
      "Soma tudo antes de procurar: entrada, custos notariais, registo e uma reserva para obras. Em Luanda, os custos de transação somam tipicamente 3–5% do valor de compra — esquecer isto atrasa meses.",
      "Na visita, liga a luz e a água, confirma a matrícula do imóvel e compara pelo menos três opções na mesma zona antes de negociar. Os melhores preços aparecem nos primeiros dois dias de anúncio.",
      "Por fim, nunca pagues sobre mão. Sinal e caução por escrito, com recibo, e a escritura no notário com levantamento no mesmo dia. O checklist final está no fim deste guia.",
    ],
  },
  "credito-habitacao-angola": {
    quote: "A entrada mínima muda o vetor da prestação: 20% de entrada costuma valer mais do que qualquer campanha de taxas.",
    paragraphs: [
      "O crédito à habitação em Angola existe e funciona — mas raramente como se anuncia. Entre bancos, as regras reais da taxa, a entrada mínima e as garantias aceites variam mais do que os cartazes mostram.",
      "Na prática, os bancos financiadores pedem entrada entre 20% e 30%, prazo de até 20 anos e vinculação de salário. A taxa nominal esconde seguros e comissões que somam tipicamente 2–3 pontos percentuais no crédito efetivo total.",
      "Simula antes de assinar: em 15 anos, a diferença entre uma taxa de 12% e outra de 16% chega a centenas de milhares de kwanzas. Pede sempre a ficha padronizada de informação ao consumidor.",
      "Documento a documento: fim de obra, caderneta predial e certidão do registo são pré-requisitos em todos os bancos. Sem isto, o processo não arranca — independentemente do perfil de crédito.",
    ],
  },
  "contrato-arrendamento-angola": {
    quote: "Acordos verbais não ficam para a revista do contrato: o que não está escrito não se executa.",
    paragraphs: [
      "O contrato de arrendamento é a garantia de ambas as partes — e, em Angola, é cada vez mais comum assinar contratos sem as cláusulas essenciais. O que não pode faltar: identificação das partes, imóvel, prazo, renda e inventário completo.",
      "A caução de um a dois meses deve ficar definida com as condições de devolução, incluindo o estado do imóvel na saída e prazos de restituição depois da vistoria.",
      "O reajuste anual impresso deve indicar o mecanismo — índice ou percentual fixo — e a data de revisão. Sem cláusula, o reajuste só é válido por acordo escrito de ambas as partes.",
      "Antes de assinar, confere que o quem assina é o proprietário ou gestor documentado. Enquadra no inventário os equipamentos, buchas e contadores, com leitura do dia do início.",
    ],
  },
  "talatona-vs-viana": {
    quote: "Talatona cobra a infra-estrutura no preço; Viana dá espaço e pede deslocação — o m² sai igual quando contas a gasolina.",
    paragraphs: [
      "Talatona e Viana são os dois polos de Luanda, e a comparação vai além do preço por m²: infra-estrutura, tempo de deslocação e tendência de valorização explicam cada kw investido.",
      "Em Talatona, o m² médio ronda 145 000 Kz com vias asfaltadas, energia estabilizada e serviços dentro do condomínio. Em Viana, o m² cai para 61 000–75 000 Kz, com lotes maiores e infra-estrutura a reforçar.",
      "O tempo de deslocação é o desconto invisível: morar em Viana soma 35–45 minutos por dia até Belas ou Maianga. Em Talatona, o raio de serviços reduz esse custo para quase zero.",
      "A leitura do trimestre: Talatona segura valor com investimento contínuo; Viana cresce com a expansão viária. Para rendimento de arrendamento, Talatona rende mais rápido; para terreno a construir, Viana dá mais m² por kw.",
    ],
  },
  "verificar-documentacao-imovel": {
    quote: "Sem certidão do registo predial, não avances — qualquer outra verificação é secundária.",
    paragraphs: [
      "Antes de qualquer visita agendada para negociação, o passo zero é a documentação. Certidão do registo predial, caderneta predial e fim de obra são o trio mínimo — e os três têm de estar no nome de quem vende.",
      "A certidão confirma proprietário, ónus e matrícula; a caderneta liga o imóvel ao contribuinte; o fim de obra fecha a legalidade da construção. Pede o número da matrícula e confere tudo no balcão do registo.",
      "Se o imóvel está em regime de inventário (herança), exige a autorização de todos os herdeiros por escrito. É o ponto que mais compras de segunda mão trava em Angola.",
      "Nas despesas, conta com 1% do valor para o registo e custos notariais — e reserva margem para a leitura dos contadores no dia de arranque. Documentos em ordem, negociação centrada no preço.",
    ],
  },
  "bairros-benguela-crescimento": {
    quote: "Baía Azul encabeça a lista, mas o interior de Benguela é onde o jogo está ainda no início.",
    paragraphs: [
      "Benguela em 2026 cresce além da marginal: os dados de procura do casas.ao mostram cinco bairros com expansão forte — e Baía Azul é apenas o mais visível deles.",
      "Baía Azul comanda com procura duplicada no ano, incentivada pelo turismo de fim de semana e pela frente mar a requalificar. Cavaco segue de perto, com condomínios novos e preços ainda ao nível de entrada.",
      "No interior, Bengo e Canjala estão a emergir nas buscas de terreno — preços de lote ao nível de 2019 e infra-estrutura a chegar pela via regional.",
      "Para compra com vista a arrendar, o mapa sugere: frente mar e condomínio fechado no litoral; terreno para construir, onde falta oferta, no interior.",
    ],
  },
};
