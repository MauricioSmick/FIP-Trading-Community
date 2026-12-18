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
        description:
          "TradingView do Zero · Formação · Finanças · Inglês/Português\n\nValdir abre o chart de exemplo, corta o ruído visual e troca o watchlist caótico pelo foco cirúrgico em EUR/USD. Entre grelhas apagadas, dark mode e timeframes de leitura macro, o setup fica pronto para o teste real.",
        duration: "16 min",
        level: "Iniciante",
        views: 7, // visualizações no Bunny (atualize de vez em quando)
        thumb: "imagens/free/vertical/tradingview.jpeg",
        banner: "imagens/free/horizontal/banner-tradingview.jpg",
      },
      {
        id: "e8bae562-7e96-47c4-8429-11a487ce3de2",
        title: "Modelos",
        description:
          "Modelos de Entrada no Gráfico · Formação · Finanças · Português\n\nNada no mercado acontece por acaso: a aula apresenta os conceitos e modelos de entrada — de supply e demand a FVG, breaker, order blocks, inside bars e IFVG — e mostra como transformá-los em caixas com cores e rótulos salvos em template. Uma base visual rápida para aplicar o mesmo padrão sem reescrever tudo a cada análise.",
        duration: "14 min",
        level: "Iniciante",
        views: 9, // visualizações no Bunny (atualize de vez em quando)
        thumb: "imagens/free/vertical/modelos.jpeg",
        banner: "imagens/free/horizontal/banner-modelos.jpg",
      },
      {
        id: "8645c09e-02ba-4545-86b9-00803e94044b",
        title: "Risco Retorno",
        description:
          "Risco, Retorno e Gestão de Trade · Formação · Finanças · Português\n\nÀs portas do NFP, a aula desvenda como usar as ferramentas de long e short position no gráfico, calcular rácios risco/retorno e travar perdas com stop loss antes de o mercado reagir. Uma matemática simples — de 1:2 em diante — para proteger a banca e não deixar a conta entregue à sorte.",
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
        description:
          "As Fases do Trader · Formação · Psicologia · Português\n\nNo encerramento da psicologia na FIP, a euforia inicial de achar que o mercado é fácil choca de frente com a queda livre — a sequência de perdas que separa quem fica por convicção de quem entrou por moda. Uma viragem crua antes de o mapa das fases avançar.",
        duration: "14 min",
        thumb: "imagens/free/vertical/fases-de-um-trader.jpeg",
        banner: "imagens/free/horizontal/banner-fases-de-um-trader.jpg",
      },
      {
        id: "2cdaa596-cab8-4a2d-8663-3f8532d8d096",
        title: "Medo do Mercado",
        description:
          "O Medo no Mercado · Formação · Psicologia · Português\n\nEntre FOMO, ansiedade e o reflexo de defesa que o cérebro copia de antigas deceções, Nuno Valdir desmonta por que razão aceitar perdas planeadas — como um limite diário de 20 euros — é o único antídoto contra a ilusão de renda fixa. Um lembrete direto de que, sem gestão de risco, o medo dita cada clique.",
        duration: "9 min",
        thumb: "imagens/free/vertical/medo-do-mercado.jpeg",
        banner: "imagens/free/horizontal/banner-medo-do-mercado.jpg",
      },
      {
        id: "ca5dd9d9-8a98-4672-bd1f-879106f8def7",
        title: "Ganância",
        description:
          "Ganância, Sorte e Psicologia · Formação · Psicologia · Português\n\nAntes de falar de lot size ou pips, a aula expõe o inimigo número um de quem chega ao mercado: a ilusão de enriquecer depressa e confundir sorte de principiante com domínio técnico. Entre o peso físico das perdas e a memória crua de uma conta de 40 libras exposta ao ouro e ao NFP, fica o aviso de que a ganância cobra sempre juros altos.",
        duration: "11 min",
        thumb: "imagens/free/vertical/ganancia.jpeg",
        banner: "imagens/free/horizontal/banner-ganancia.jpg",
      },
      {
        id: "bf136937-aad2-44da-af0e-c31063c4aebc",
        title: "Negociação de Vingança",
        description:
          "Operação Vingança e Ego · Formação · Psicologia · Português\n\nEntre um susto ao vivo com uma posição aberta e o relato cru de uma perda de 95 libras, a aula desmonta o impulso de tentar recuperar o que o mercado já levou. Entre perdas maiores do que os ganhos, conta queimada e a tentação de culpar a corretora, fica a regra de virar a página: dinheiro perdido não se persegue.",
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
        description:
          "Order Blocks na Prática · Formação · Finanças · Português\n\nEntre uma venda ao vivo em EUR/USD com drawdown no MetaTrader 5 e a leitura do daily bias, a aula salta do contexto real para a anatomia dos order blocks no TradingView. Dos higher highs e higher lows que deixam piscinas de liquidez por varrer aos blocos cor-de-rosa usados para reagir sem mitigação, fica o contraste cru entre a teoria limpa e o mercado a mexer.",
        duration: "26 min",
        thumb: "imagens/free/vertical/blocos-de-ordem-2025.jpeg",
        banner: "imagens/free/horizontal/banner-blocos-de-ordem-2025.jpg",
      },
      {
        id: "9781e1b6-0bd3-40c0-ab82-02859f28f880",
        title: "FVG",
        description:
          "Fair Value Gaps na Prática · Formação · Finanças · Português\n\nSobre EUR/USD em 15 minutos, a sessão disseca como ler o daily bias, o varrimento da sessão asiática e os desequilíbrios deixados em Frankfurt para identificar FVGs e zonas de supply. Entre leitura de estrutura em H1/H4 e desenhos de apoio, o foco recai na paciência para esperar o preço voltar ao ponto certo.",
        duration: "21 min",
        thumb: "imagens/free/vertical/fvg.jpeg",
        banner: "imagens/free/horizontal/banner-fvg.jpg",
      },
      {
        id: "98fee99b-9c9b-4c1d-a7f7-4746ba966d97",
        title: "Pool de Liquidez",
        description:
          "Piscinas de Liquidez e Quebra de Estrutura · Formação · Finanças · Português\n\nSobre GBP/USD em 15 minutos, a aula mergulha na caça ao dinheiro do mercado — da distinção entre liquidez de baixa e alta resistência aos equal lows que o preço acaba sempre por varrer. Entre leituras de daily bias, memória do gráfico e um esboço final em BoS, fica o lembrete de que o ruído de retalho existe para alimentar o próximo movimento.",
        duration: "14 min",
        thumb: "imagens/free/vertical/pool-de-liquidez.jpeg",
        banner: "imagens/free/horizontal/banner-pool-de-liquidez.jpg",
      },
      {
        id: "08726167-0b86-4be3-b5cf-f225a3081420",
        title: "Indicadores",
        description:
          "Order Blocks e Smart Money · Formação · Finanças · Português\n\nA segunda fase troca o chartismo clássico pela leitura institucional do Smart Money e abre o caminho para os order blocks. Entre uma janela anónima para não estragar o setup e a passagem do EUR/USD de 15 minutos para GBP/AUD em H1, a aula mostra como tempos gráficos maiores limpam o ruído antes de caçar zonas de execução.",
        duration: "28 min",
        thumb: "imagens/free/vertical/indicadores.jpeg",
        banner: "imagens/free/horizontal/banner-indicadores.jpg",
      },
      {
        id: "12d867fa-c09f-4ac8-b64c-a0a86bee8c2d",
        title: "Harmónicos",
        description:
          "Padrões Harmónicos no Gráfico · Formação · Finanças · Português\n\nEntre login apressado no TradingView e um gráfico de XAU/USD em 15 minutos, a fase 5 introduz os padrões harmónicos — das asas de butterfly e bat à leitura de pontos de reversão e confluência. Um esboço rápido para reconhecer simetrias no preço antes de passar à aplicação prática.",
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
        description:
          "Análise Fundamental e Calendário Económico · Formação · Finanças · Português\n\nEntre o X/Twitter e o calendário económico do Investing.com, a sétima parte mostra como filtrar o ruído macroeconómico e deixar apenas os países e eventos de três estrelas que mexem com os pares operados. Do CPI/IPC ao NFP e às taxas de juro, fica o guia rápido para tratar as notícias como o combustível que dispara o gráfico.",
        duration: "10 min",
        thumb: "imagens/free/vertical/noticias.jpeg",
        banner: "imagens/free/horizontal/banner-noticias.jpg",
      },
      {
        id: "704d5b63-855e-482a-b33e-6a8af5669a5d",
        title: "Operando Notícias",
        description:
          "Operar Notícias Pós-Evento · Formação · Finanças · Português\n\nEntre o calendário económico do Investing.com e o ruído que não aparece lá fora, a aula mostra como operar notícias sem cair no gambling: sair antes do impacto, acompanhar o X/Twitter para catalisadores europeus e caçar liquidez e order blocks em GBP/USD e EUR/USD já no pós-notícia. Entre drawdowns aguentados em 5 minutos e capturas do diário de trading, fica a regra de ouro de nunca apostar no meio da tempestade.",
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
