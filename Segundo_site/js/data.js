/* ==========================================================
   DADOS DO SITE — é aqui que você adiciona/edita as aulas.
   ========================================================== */

window.FIP_CONFIG = {
  // ID da biblioteca no Bunny Stream (o número no URL do player)
  libraryId: "839621",

  // Opcional: hostname do Pull Zone do Bunny (ex.: "vz-a1b2c3d4-123.b-cdn.net").
  // Se preencher, as capas dos vídeos aparecem automaticamente.
  // Se deixar vazio, o site gera uma capa vermelha com o título.
  pullZoneHost: "vz-85d2bbb9-88c.b-cdn.net",

  // Endereço do servidor premium no Cloudflare Workers.
  premiumApi: "https://fip-premium.baratacn11.workers.dev",

  // Bloqueia o botão direito do rato (dissuasão simples, não é protecção real)
  blockContextMenu: true,
};

/*
  Cada vídeo:
    id          -> GUID do vídeo no Bunny (a parte final do URL do player)
    title       -> título mostrado no card
    description -> texto curto
    duration    -> opcional, ex.: "12 min"
    level       -> opcional, ex.: "Iniciante"
    thumb       -> opcional, URL de uma imagem (sobrepõe a capa automática)
    hero        -> true para aparecer no carrossel do topo (se nenhuma tiver, usa as 3 primeiras)
    soon        -> true para mostrar "Em breve" (sem id)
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
        thumb: "img/aula1-tradingview.png",
      },
      {
        id: "e8bae562-7e96-47c4-8429-11a487ce3de2",
        title: "Modelos",
        description: "Segunda aula gratuita: os modelos que vamos usar nas análises.",
        duration: "14 min",
        level: "Iniciante",
        thumb: "img/aula2-modelos.png",
      },
      {
        id: "8645c09e-02ba-4545-86b9-00803e94044b",
        title: "Risco Retorno",
        description: "Terceira aula gratuita: como pensar em risco e retorno em cada operação.",
        duration: "21 min",
        level: "Iniciante",
        thumb: "img/aula3-risco-retorno.png",
      },
    ],
  },

  /* Exemplo de categoria futura — apague ou substitua pelos seus vídeos reais */
  {
    name: "Em breve",
    videos: [
      { soon: true, title: "Novas aulas a caminho", description: "Estamos a preparar mais conteúdo." },
      { soon: true, title: "Novas aulas a caminho", description: "Estamos a preparar mais conteúdo." },
      { soon: true, title: "Novas aulas a caminho", description: "Estamos a preparar mais conteúdo." },
    ],
  },
];

/*
  Rodapé: colunas de links. Só aparecem colunas com pelo menos um link.
  Exemplo para acrescentar uma coluna:
    { title: "Comunidade", links: [{ label: "WhatsApp", href: "https://..." }] }
*/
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