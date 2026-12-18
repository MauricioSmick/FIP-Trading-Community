/* ==========================================================
   DADOS DO SITE — é aqui que você adiciona/edita as aulas.
   ========================================================== */

window.FIP_CONFIG = {
  // ID da biblioteca no Bunny Stream (o número no URL do player)
  libraryId: "839621",

  // Hostname do Pull Zone do Bunny (miniaturas automáticas dos vídeos).
  pullZoneHost: "vz-85d2bbb9-88c.b-cdn.net",

  // Endereço do servidor premium (Cloudflare Worker).
  // Enquanto estiver vazio, a aba Premium fica escondida.
  premiumApi: "https://fip-premium.baratacn11.workers.dev",

  // Bloqueia o botão direito do rato (dissuasão simples, não é protecção real)
  blockContextMenu: true,
};

/*
  Campo opcional "views" em cada aula: número de visualizações (o Bunny mostra-o
  em cada vídeo). Serve para a ordenação "Mais vistas". Sem "views", conta 0.
  Estrutura esperada no GitHub dentro de Segundo_site/imagens/:
    - Segundo_site/imagens/free/vertical/*.jpeg
    - Segundo_site/imagens/free/horizontal/banner-*.jpg
    - Segundo_site/imagens/premium/vertical/*.jpeg
*/
window.FIP_CATEGORIES = [
  {
    name: "Comece aqui",
    videos: [
      {
        id: "3201fcbb-2546-46f6-aa05-4829b750ea2a",
        title: "TradingView e Configurações",
        description: "Aula introdutória com as configurações essenciais para começar a operar com clareza.",
        duration: "16 min",
        level: "Iniciante",
        views: 7, // visualizações no Bunny (atualize de vez em quando)
        thumb: "imagens/free/vertical/tradingview.jpeg",
        banner: "imagens/free/horizontal/banner-tradingview.jpg",
      },
      {
        id: "e8bae562-7e96-47c4-8429-11a487ce3de2",
        title: "Modelos",
        description: "Segunda aula gratuita: os modelos que vamos usar nas análises.",
        duration: "14 min",
        level: "Iniciante",
        views: 9, // visualizações no Bunny (atualize de vez em quando)
        thumb: "imagens/free/vertical/modelos.jpeg",
        banner: "imagens/free/horizontal/banner-modelos.jpg",
      },
      {
        id: "8645c09e-02ba-4545-86b9-00803e94044b",
        title: "Risco Retorno",
        description: "Terceira aula gratuita: como pensar em risco e retorno em cada operação.",
        duration: "21 min",
        level: "Iniciante",
        views: 8, // visualizações no Bunny (atualize de vez em quando)
        thumb: "imagens/free/vertical/risco-retorno.jpeg",
        banner: "imagens/free/horizontal/banner-risco-retorno.jpg",
      },
    ],
  },

  {
    name: "Psicologia",
    videos: [
      {
        id: "8ca5db6e-63db-4117-92ef-74bd2b49b99e",
        title: "Fases de um Trader",
        description: "Aula gratuita sobre as fases por que passa um trader.",
        duration: "14 min",
        thumb: "imagens/free/vertical/fases-de-um-trader.jpeg",
        banner: "imagens/free/horizontal/banner-fases-de-um-trader.jpg",
      },
      {
        id: "2cdaa596-cab8-4a2d-8663-3f8532d8d096",
        title: "Medo do Mercado",
        description: "Aula gratuita sobre o medo no mercado.",
        duration: "9 min",
        thumb: "imagens/free/vertical/medo-do-mercado.jpeg",
        banner: "imagens/free/horizontal/banner-medo-do-mercado.jpg",
      },
      {
        id: "ca5dd9d9-8a98-4672-bd1f-879106f8def7",
        title: "Ganância",
        description: "Aula gratuita sobre a ganância.",
        duration: "11 min",
        thumb: "imagens/free/vertical/ganancia.jpeg",
        banner: "imagens/free/horizontal/banner-ganancia.jpg",
      },
      {
        id: "bf136937-aad2-44da-af0e-c31063c4aebc",
        title: "Negociação de Vingança",
        description: "Aula gratuita sobre negociação de vingança (revenge trading).",
        duration: "12 min",
        thumb: "imagens/free/vertical/negociacao-de-vinganca.jpeg",
        banner: "imagens/free/horizontal/banner-negociacao-de-vinganca.jpg",
      },
    ],
  },

  {
    name: "Análise técnica",
    videos: [
      {
        id: "52302194-f8d5-4bb2-9af0-622168cc3cf8",
        title: "Blocos de Ordem 2025",
        description: "Aula gratuita sobre blocos de ordem.",
        duration: "26 min",
        thumb: "imagens/free/vertical/blocos-de-ordem-2025.jpeg",
        banner: "imagens/free/horizontal/banner-blocos-de-ordem-2025.jpg",
      },
      {
        id: "9781e1b6-0bd3-40c0-ab82-02859f28f880",
        title: "FVG",
        description: "Aula gratuita sobre FVG.",
        duration: "21 min",
        thumb: "imagens/free/vertical/fvg.jpeg",
        banner: "imagens/free/horizontal/banner-fvg.jpg",
      },
      {
        id: "98fee99b-9c9b-4c1d-a7f7-4746ba966d97",
        title: "Pool de Liquidez",
        description: "Aula gratuita sobre pools de liquidez.",
        duration: "14 min",
        thumb: "imagens/free/vertical/pool-de-liquidez.jpeg",
        banner: "imagens/free/horizontal/banner-pool-de-liquidez.jpg",
      },
      {
        id: "08726167-0b86-4be3-b5cf-f225a3081420",
        title: "Indicadores",
        description: "Aula gratuita sobre indicadores.",
        duration: "28 min",
        thumb: "imagens/free/vertical/indicadores.jpeg",
        banner: "imagens/free/horizontal/banner-indicadores.jpg",
      },
      {
        id: "12d867fa-c09f-4ac8-b64c-a0a86bee8c2d",
        title: "Harmónicos",
        description: "Aula gratuita sobre padrões harmónicos.",
        duration: "11 min",
        thumb: "imagens/free/vertical/harmonicos.jpeg",
        banner: "imagens/free/horizontal/banner-harmonicos.jpg",
      },
    ],
  },

  {
    name: "Notícias",
    videos: [
      {
        id: "cf520855-4cf9-4fa3-8bed-aedb1eebdce8",
        title: "Notícias",
        description: "Aula gratuita sobre notícias e o seu impacto no mercado.",
        duration: "10 min",
        thumb: "imagens/free/vertical/noticias.jpeg",
        banner: "imagens/free/horizontal/banner-noticias.jpg",
      },
      {
        id: "704d5b63-855e-482a-b33e-6a8af5669a5d",
        title: "Operando Notícias",
        description: "Aula gratuita sobre como operar em dias de notícias.",
        duration: "8 min",
        thumb: "imagens/free/vertical/operando-noticias.jpeg",
        banner: "imagens/free/horizontal/banner-operando-noticias.jpg",
      },
    ],
  },
];

window.FIP_FOOTER = [
  {
    title: "Navegação",
    links: [
      { label: "Início", href: "#" },
      { label: "Aulas", href: "#catalog" },
      { label: "Biblioteca", href: "#library" },
    ],
  },
];
