/* ==========================================================
   DADOS DO SITE — é aqui que você adiciona/edita as aulas.
   ========================================================== */

window.FIP_CONFIG = {
  // ID da biblioteca no Bunny Stream (o número no URL do player)
  libraryId: "839621",

  // Hostname do Pull Zone do Bunny (miniaturas automáticas dos vídeos).
  pullZoneHost: "vz-85d2bbb9-88c.b-cdn.net",

  // Endereço do servidor premium (ex.: "https://fip-premium.seunome.workers.dev").
  // Enquanto estiver vazio, a aba Premium fica escondida.
  premiumApi: "https://fip-premium.mauriciosmick.workers.dev",

  // Bloqueia o botão direito do rato (dissuasão simples, não é protecção real)
  blockContextMenu: true,
};

/*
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
        thumb: "imagens/free/vertical/tradingview.jpeg",
        banner: "imagens/free/horizontal/banner-tradingview.jpg",
      },
      {
        id: "e8bae562-7e96-47c4-8429-11a487ce3de2",
        title: "Modelos",
        description: "Segunda aula gratuita: os modelos que vamos usar nas análises.",
        duration: "14 min",
        level: "Iniciante",
        thumb: "imagens/free/vertical/modelos.jpeg",
        banner: "imagens/free/horizontal/banner-modelos.jpg",
      },
      {
        id: "8645c09e-02ba-4545-86b9-00803e94044b",
        title: "Risco Retorno",
        description: "Terceira aula gratuita: como pensar em risco e retorno em cada operação.",
        duration: "21 min",
        level: "Iniciante",
        thumb: "imagens/free/vertical/risco-retorno.jpeg",
        banner: "imagens/free/horizontal/banner-risco-retorno.jpg",
      },
    ],
  },

  {
    name: "Psicologia",
    videos: [
      {
        id: "",
        title: "Fases de um Trader",
        description: "Aula gratuita sobre as fases por que passa um trader.",
        duration: "14 min",
        thumb: "imagens/free/vertical/fases-de-um-trader.jpeg",
        banner: "imagens/free/horizontal/banner-fases-de-um-trader.jpg",
      },
      {
        id: "",
        title: "Medo do Mercado",
        description: "Aula gratuita sobre o medo no mercado.",
        duration: "9 min",
        thumb: "imagens/free/vertical/medo-do-mercado.jpeg",
        banner: "imagens/free/horizontal/banner-medo-do-mercado.jpg",
      },
      {
        id: "",
        title: "Ganância",
        description: "Aula gratuita sobre a ganância.",
        duration: "11 min",
        thumb: "imagens/free/vertical/ganancia.jpeg",
        banner: "imagens/free/horizontal/banner-ganancia.jpg",
      },
      {
        id: "",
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
        id: "",
        title: "Blocos de Ordem 2025",
        description: "Aula gratuita sobre blocos de ordem.",
        duration: "26 min",
        thumb: "imagens/free/vertical/blocos-de-ordem-2025.jpeg",
        banner: "imagens/free/horizontal/banner-blocos-de-ordem-2025.jpg",
      },
      {
        id: "",
        title: "FVG",
        description: "Aula gratuita sobre FVG.",
        duration: "21 min",
        thumb: "imagens/free/vertical/fvg.jpeg",
        banner: "imagens/free/horizontal/banner-fvg.jpg",
      },
      {
        id: "",
        title: "Pool de Liquidez",
        description: "Aula gratuita sobre pools de liquidez.",
        duration: "14 min",
        thumb: "imagens/free/vertical/pool-de-liquidez.jpeg",
        banner: "imagens/free/horizontal/banner-pool-de-liquidez.jpg",
      },
      {
        id: "",
        title: "Indicadores",
        description: "Aula gratuita sobre indicadores.",
        duration: "28 min",
        thumb: "imagens/free/vertical/indicadores.jpeg",
        banner: "imagens/free/horizontal/banner-indicadores.jpg",
      },
      {
        id: "",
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
        id: "",
        title: "Notícias",
        description: "Aula gratuita sobre notícias e o seu impacto no mercado.",
        duration: "10 min",
        thumb: "imagens/free/vertical/noticias.jpeg",
        banner: "imagens/free/horizontal/banner-noticias.jpg",
      },
      {
        id: "",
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
