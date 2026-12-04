/* ==========================================================================
   CONFIG DA MARCA
   Tudo o que é específico do cliente mora aqui: nome, cidade, WhatsApp,
   Instagram, horário, endereço, serviços e as recomendações do seletor
   "Qual é o seu caso?". Para trocar a marca, edite só este arquivo
   (e, para o preview de link no WhatsApp, as 4 linhas de <head> do index.html,
   veja README.md).
   ========================================================================== */
window.SITE = {
  brand: {
    name: "Obsidiana Detail Studio",
    short: "Obsidiana",          // wordmark (texto em caixa alta)
    descriptor: "Detail Studio", // linha pequena ao lado do wordmark
    tagline: "Estética automotiva técnica",
  },

  city: "Sul Fluminense, RJ",
  address: ["Rua Exemplo, 000", "Bairro, Sul Fluminense, RJ"], // placeholder
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sul+Fluminense+RJ", // placeholder: troque pela rota real

  // Somente dígitos, com DDI e DDD. Placeholder: 55 + DDD + número.
  whatsapp: "5500000000000",
  instagram: "obsidiana.detail", // só o @ sem o arroba

  hours: [
    ["Segunda a sexta", "08h às 18h"],
    ["Sábado", "08h às 13h"],
    ["Domingo", "Fechado"],
  ],

  // Mensagem padrão (botões gerais). {brand} vira o nome da marca.
  messages: {
    agendar: "Olá! Vim pelo site da {brand} e quero agendar uma avaliação do meu carro.",
    service: "Olá! Vim pelo site da {brand} e quero um orçamento de {service}. Modelo e ano do carro: (informar).",
  },

  /* Serviços: a ordem aqui é a ordem na página (01 a 06).
     image: caminho base, sem extensão. O site usa NOME.webp (1600w) e NOME-800.webp (800w). */
  services: [
    {
      id: "lavagem",
      name: "Lavagem técnica",
      line: "Lavagem de contato seguro, que limpa sem criar risco novo.",
      detail:
        "Pré-lavagem, shampoo de pH controlado e secagem sem arrastar sujeira. Serve para manter a pintura em dia entre uma proteção e outra.",
      image: "assets/img/svc-1-lavagem",
      alt: "Gotas d'água sobre pintura preta, com faixas de luz refletidas no verniz",
    },
    {
      id: "polimento",
      name: "Polimento técnico",
      line: "Remove riscos finos e opacidade, devolvendo a profundidade da cor.",
      detail:
        "Polir é nivelar uma camada mínima do verniz com abrasivo, sob luz de inspeção. O estúdio mede a espessura antes, para corrigir sem tirar mais do que o necessário.",
      image: "assets/img/svc-2-polimento",
      alt: "Pintura escura com riscos finos de um lado e reflexo limpo do outro, separados por uma linha de luz",
    },
    {
      id: "vitrificacao",
      name: "Vitrificação de pintura",
      line: "Camada cerâmica que protege o verniz e facilita a lavagem.",
      detail:
        "É um revestimento transparente aplicado sobre a pintura já corrigida. Repele água e sujeira e aprofunda o brilho. Não é blindagem: pedra e risco ainda marcam.",
      image: "assets/img/svc-3-vitrificacao",
      alt: "Faixas de luz nítidas refletidas em pintura preta de alto brilho",
    },
    {
      id: "higienizacao",
      name: "Higienização interna",
      line: "Limpeza profunda de bancos, carpete e teto, sem encharcar.",
      detail:
        "Aspiração, extração e limpeza por material: couro, tecido e plástico recebem produtos diferentes. O carro volta seco e sem cheiro forte de produto.",
      image: "assets/img/svc-4-higienizacao",
      alt: "Banco de couro escuro com costura em losangos sob luz lateral",
    },
    {
      id: "ppf",
      name: "Película de proteção PPF",
      line: "Filme transparente que absorve o impacto de pedras e pequenos riscos.",
      detail:
        "PPF é um filme de poliuretano aplicado nas áreas de maior desgaste, como para-choque e capô. Quando removido, a pintura original continua por baixo.",
      image: "assets/img/svc-5-ppf",
      alt: "Borda diagonal de película transparente sobre pintura escura, com reflexos mais nítidos de um lado",
    },
    {
      id: "farois",
      name: "Revitalização de faróis",
      line: "Tira o amarelado e devolve a transparência da lente.",
      detail:
        "O amarelado vem da oxidação da lente. Lixamento progressivo, polimento e selante com proteção UV devolvem a luz à noite, o que também é segurança.",
      image: "assets/img/svc-6-farois",
      alt: "Farol de carro em close, com duas lentes de projetor e linha de LED na borda superior",
    },
  ],

  /* "Qual é o seu caso?": cada objetivo aponta para um serviço (id acima). */
  cases: [
    {
      id: "vender",
      label: "Vou vender o carro",
      service: "polimento",
      why: [
        "Pintura uniforme é a primeira coisa que o comprador vê.",
        "Corrigimos o que dá para corrigir, sem tirar verniz além do necessário.",
      ],
      message:
        "Olá! Vim pelo site da {brand}. Vou vender meu carro e quero um orçamento de polimento técnico para valorizar a pintura. Modelo e ano: (informar).",
    },
    {
      id: "novo",
      label: "Carro novo ou zero km",
      service: "vitrificacao",
      why: [
        "Pintura nova ainda não tem defeito: proteger agora custa menos do que corrigir depois.",
        "A camada cerâmica fecha o verniz contra chuva ácida e sujeira.",
      ],
      message:
        "Olá! Vim pelo site da {brand}. Tenho um carro novo (ou zero km) e quero um orçamento de vitrificação de pintura. Modelo e ano: (informar).",
    },
    {
      id: "manutencao",
      label: "Manutenção do dia a dia",
      service: "lavagem",
      why: [
        "Lavar sem riscar é o que mantém o brilho entre uma proteção e outra.",
        "Contato seguro, produtos de pH controlado e secagem sem arrastar sujeira.",
      ],
      message:
        "Olá! Vim pelo site da {brand}. Quero um orçamento de lavagem técnica para a manutenção do meu carro. Modelo e ano: (informar).",
    },
  ],
};
