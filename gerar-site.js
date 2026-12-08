/* =========================================================
   Gerador do site DH Representações
   ---------------------------------------------------------
   Todo o conteúdo (empresa, equipe, representadas) fica nos
   DADOS abaixo. Para atualizar o site:
     1. edite os dados
     2. rode:  node gerar-site.js
   Ele recria index.html, representadas/*.html e a política.
   CSS (css/style.css) e JS (js/main.js) são editados direto.
   ========================================================= */
const fs = require("fs");
const path = require("path");

// ---------------------------------------------------------
// DADOS
// ---------------------------------------------------------
const SITE = {
  url: "https://dhrepresentacoes.com.br",
  nome: "DH Representações",
  endereco: "Rua Rotary Internacional, 299 – Bairro Pedregal",
  cidade: "Lagoa Vermelha – RS",
  telefone: "5433586050",          // fixo do escritório
  whatsapp: "5554999758770",       // WhatsApp principal (com 55 + DDD): José Reis
  email: "atendimento@dh.ind.br",
  horario: "Seg. a sex., 8h às 18h",
  // Números de credibilidade informados pela DH (o de indústrias é contado automaticamente)
  numeros: [
    { valor: "+20", texto: "anos de mercado" },
    { valor: "+500", texto: "empresas atendidas" },
  ],
};

const SEGMENTOS = {
  moveis:     { nome: "Componentes e ferragens para móveis", curto: "Móveis", icone: "tool" },
  perfis:     { nome: "Perfis de alumínio e plástico",       curto: "Perfis", icone: "layers" },
  vidros:     { nome: "Vidros processados",                  curto: "Vidros", icone: "glass" },
  iluminacao: { nome: "Iluminação LED para móveis",          curto: "LED", icone: "glass" },
  embalagens: { nome: "Embalagens e resinas",                curto: "Embalagens", icone: "package" },
};

// atende = slugs das representadas que cada vendedor atende (definido pela DH em 13/11/2026).
// Sem "atende": gerência do escritório (contato geral); aparece na equipe, não nas páginas das representadas.
// regiao = área de atendimento, quando o vendedor não atende o estado todo.
const EQUIPE = [
  { nome: "Evandro Silva",    cargo: "Proprietário",       fone: "54996260648", email: "atendimento@dh.ind.br" },
  { nome: "José Reis",        cargo: "Diretor de vendas", fone: "54999758770", email: "jose@dh.ind.br" },
  { nome: "Jefersson Didoné", cargo: "Representante comercial", fone: "54981295827", email: "jefersson@dh.ind.br",
    atende: ["bragagnolo", "hd-ferragens", "plastiben", "alpa"] },
  { nome: "Palmer Bueno",     cargo: "Representante comercial", fone: "54999876260", email: "palmer@dh.ind.br",
    atende: ["glass-house", "ageplast", "iluminium", "mmn", "benpor", "sannypack"] },
  { nome: "Fausto Manto",     cargo: "Representante comercial", fone: "54999300433", email: "fausto@dh.ind.br",
    atende: ["puxe", "alcaplas", "formato"] },
  { nome: "Higor dos Reis",   cargo: "Representante comercial", fone: "47997689965", email: "higor@dh.ind.br",
    atende: ["glass-house", "alcaplas", "ageplast", "puxe", "iluminium", "alumiconte"], regiao: "Litoral de Santa Catarina" },
];
EQUIPE.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")); // ordem alfabética em todo o site
const vendedoresDe = (slug) => EQUIPE.filter((p) => (p.atende || []).includes(slug));
const primeiroNome = (p) => p.nome.split(" ")[0];

// Textos conferidos nos sites oficiais das representadas (novembro de 2026).
// Link de catálogo: endereço completo (site da indústria) ou arquivo em catalogos/ (servido pelo próprio site).
const linkPdf = (u, base) => (/^https?:/.test(u) ? u : base + u);
// fotos: { src, alt, pos? } — pos = object-position, para escolher a parte da foto que aparece no recorte.
// catalogo = catálogo principal (botão do card); catalogosExtras = outros PDFs na página da empresa.
// Catálogos em dhrepresentacoes.com.br/wp-content: mover para a pasta do site antes de desligar o WordPress.
const REPRESENTADAS = [
  {
    slug: "alpa", nome: "Alpa", segmento: "moveis",
    resumo: "Perfis plásticos, puxadores e acessórios para móveis, com certificação ISO 9001.",
    local: "São Bento do Sul – SC", fundacao: "1997",
    slogan: "Qualidade em soluções e acessórios para todos os tipos de móveis.",
    certificacoes: ["ISO 9001"],
    sobre: [
      "Fundada em 1997 em São Bento do Sul (SC), a Alpa fabrica acessórios para móveis e também peças para os setores automobilístico e civil. Atende o segmento moveleiro desde a fundação.",
      "Trabalha com peças estampadas, injetadas em zamak e extrusão de poliestireno e PVC. Os perfis são feitos sob medida, conforme a necessidade do cliente, e em diversas cores.",
      "Entre os diferenciais estão o desenvolvimento e a adaptação de novos produtos a partir da ideia do cliente, preços competitivos e pontualidade na entrega.",
    ],
    linhas: [
      "Perfis plásticos: trilhos E, U, F e AL, perfis H, I e F",
      "Perfis puxador, para LED, borda T, arremate e fixa vidro",
      "Puxadores: haste, concha, alça e Antar metalizado",
      "Acessórios: suportes de prateleira, divisores de gaveta, guias, fechos e cantoneiras",
      "Dispositivo antitombamento, sapatas e bases para dobradiça",
    ],
    catalogo: "catalogos/Alpa.pdf",
    site: "https://alpaindustrial.com.br/",
    logo: "logo-alpa.webp",
    fotos: [{ src: "alpa-industria.webp", alt: "Parque industrial da Alpa" }],
  },
  {
    slug: "plastiben", nome: "Plastiben", segmento: "moveis",
    resumo: "Roldanas, guias, freios e rodízios para portas de correr de móveis.",
    local: "São Bento do Sul – SC",
    slogan: "Qualidade em componentes para portas de correr.",
    sobre: [
      "A Plastiben é uma empresa brasileira especializada em componentes de metais e termoplásticos para portas de correr. Fica em São Bento do Sul (SC), um dos maiores polos moveleiros do Brasil.",
      "Fabrica peças por estampagem de chapas de aço, zamak injetado e termoplásticos injetados (PVC, PA, POM, PP, PE e PS). Seu Sistema de Gestão da Qualidade, com implantação da ISO 9001:2015, cobre todas as fases da fabricação, inclusive a entrega.",
      "Oferece atendimento técnico, desenvolvimento de novos produtos e projetos personalizados, e atende os principais polos moveleiros do país, como Bento Gonçalves, Oeste de SC, Arapongas, Ubá, São Paulo e Rio de Janeiro.",
    ],
    linhas: [
      "Roldanas (série PB)",
      "Rodízios",
      "Freios: amortecedor, superior e trava",
      "Guias superiores, auto-reguláveis e alta/baixa",
      "Acessórios para móveis",
      "Linha de puxadores",
    ],
    catalogo: "https://plastiben.com.br/wp-content/uploads/2024/06/ATUALIZADO.pdf",
    catalogosExtras: [{ nome: "Catálogo de puxadores (PDF)", url: "https://plastiben.com.br/wp-content/uploads/2024/06/Catalogo-Puxadores.pdf" }],
    site: "https://plastiben.com.br/",
    logo: "logo-plastiben.webp",
    fotos: [{ src: "plastiben-industria.webp", alt: "Indústria da Plastiben" }],
  },
  {
    slug: "hd-ferragens", nome: "HD Ferragens", segmento: "moveis",
    resumo: "Distribuidora de ferragens para móveis: dobradiças, trilhos telescópicos, pistões e mais.",
    local: "Curitiba – PR", fundacao: "2002",
    slogan: "Qualidade que se vê, custo-benefício que se sente.",
    sobre: [
      "Fundada em 2002 em Curitiba (PR), a HD Ferragens começou com lâminas faqueadas de madeira e, desde 2013, trabalha com ferragens e componentes para móveis. As lâminas continuam sendo fornecidas para revendas e indústrias de portas e móveis.",
      "Distribuidora atacadista, atende grandes indústrias moveleiras, revendas e lojas de marcenaria de todo o Brasil, com produtos à pronta entrega, amplo estoque regulador e agilidade no despacho.",
      "No centro de distribuição, os produtos passam por recebimento, análises e testes antes de irem para o estoque.",
    ],
    linhas: [
      "Dobradiças: clip-on, slide-on, inox, 45°, 90°, 135° e 165°",
      "Trilhos telescópicos: H30, H35, H42, H45, push open e soft closing",
      "Pistões a gás",
      "Parafusos, fechaduras e rodízios",
      "Pés, ponteiras e cabideiros",
      "Lâminas de madeira",
    ],
    catalogo: "catalogos/HD-Ferragens.pdf",
    site: "https://hdferragens.com.br/",
    logo: "logo-hd-ferragens.webp",
    videos: [{ id: "FnHb5pPcOz4", titulo: "HD Ferragens para móveis" }, { id: "TulEtDZl5Aw", titulo: "Fornecedor de ferragens para todo o Brasil" }], // canal oficial no YouTube (autoria conferida)
    fotos: [{ src: "hd-ferragens-industria.webp", alt: "Estoque e estrutura da HD Ferragens" }],
  },
  {
    slug: "puxe", nome: "Puxe Componentes", segmento: "moveis",
    resumo: "Puxadores, aramados, pés e chapas para móveis e estofados.",
    local: "Arapongas – PR",
    slogan: "Qualidade e bom gosto em acessórios para móveis.",
    sobre: [
      "Localizada em Arapongas, no norte do Paraná, a Puxe Componentes fabrica acessórios para móveis em aramado, tubos e chapas, entre outros, para a indústria moveleira, estofados e redes de lojas para profissionais da movelaria.",
      "Trabalha com equipamentos de alto padrão tecnológico e envia para indústrias de todas as regiões do Brasil. Tem sistema próprio de tratamento de efluentes.",
    ],
    linhas: [
      "Puxadores: mais de 20 modelos, como Clean, Firenze, Monaco e Trento",
      "Aramados: fruteira, porta-cinto, porta-taça e roupeiro desdobrável",
      "Pés para móveis",
      "Chapas angulares e chapa engate sofá",
      "Porta-panos",
    ],
    catalogo: "catalogos/Puxe-Puxadores.pdf",
    catalogosExtras: [{ nome: "Catálogo de acessórios (PDF)", url: "catalogos/Puxe-Acessorios.pdf" }],
    site: "https://puxecomponentes.com.br/",
    logo: "logo-puxe.webp",
    fotos: [{ src: "puxe-empresa.webp", alt: "Sede da Puxe Componentes" }],
  },
  {
    slug: "formato", nome: "Formato", segmento: "moveis",
    resumo: "Puxadores e acessórios injetados, com metalização em alto-vácuo e pintura robotizada.",
    local: "Caçador – SC", fundacao: "2003",
    sobre: [
      "Fundada em 2003, com instalações próprias em Caçador (SC), a Formato atende o setor moveleiro com uma equipe que trabalha com plástico desde os anos 90.",
      "Faz todo o processo dentro de casa: desenho, ferramentaria própria para fazer e manter os moldes, injeção de termoplásticos e acabamento de superfície com metalização em alto-vácuo, robôs de pintura, secagem ultravioleta e estufas para verniz térmico.",
      "O acabamento tem aderência, brilho e resistência a produtos químicos. Produtos especiais são desenvolvidos sob consulta.",
    ],
    linhas: [
      "Puxadores: cerca de 60 modelos, com furações em múltiplos de 32 mm",
      "Família Caçador, em 7 cores e furações de 160, 256 e 320 mm",
      "Acessórios: limitadores de gaveta e porta, rodízio deslizável, guias e batentes",
      "Metalização em alto-vácuo e pintura robotizada",
      "Produtos especiais sob consulta",
    ],
    catalogo: "catalogos/Formato.pdf",
    site: "https://sulformato.com.br/",
    logo: "logo-formato.webp",
    fotos: [{ src: "formato-fachada.webp", alt: "Fachada da Formato" }],
  },
  {
    slug: "ageplast", nome: "Ageplast", segmento: "perfis",
    semCatalogo: true, // a indústria não tem catálogo: o card não mostra "Pedir catálogo"
    resumo: "Perfis plásticos extrudados e coextrudados, difusores de LED e projetos sob medida.",
    local: "Caxias do Sul – RS",
    slogan: "Perfis personalizados para seus projetos.",
    certificacoes: ["ISO 9001 (desde 2020)"],
    sobre: [
      "Com mais de uma década de atuação, a Ageplast, de Caxias do Sul (RS), é especializada em extrusão e coextrusão de perfis plásticos personalizados. Tem certificação ISO 9001 desde 2020 e atende clientes no Brasil e no exterior.",
      "Oferece soluções padronizadas e personalizadas. Nos projetos especiais, desenvolve perfis totalmente sob medida, com apoio de engenharia.",
      "Entre os lançamentos está o difusor coextrudado para LED, que oculta os pontos de luz e tem encaixe e desencaixe rápidos, com fixação sem folgas.",
    ],
    linhas: [
      "Perfis e guarnições para a indústria moveleira",
      "Difusores de LED",
      "Perfis e guarnições para implementos rodoviários",
      "Perfis para construção civil",
      "Projetos especiais sob medida",
    ],
    site: "https://www.ageplast.com.br",
    logo: "logo-ageplast.svg",
    fotos: [{ src: "ageplast-industria.webp", alt: "Indústria de perfis plásticos da Ageplast" }],
  },
  {
    slug: "alumiconte", nome: "Alumiconte", segmento: "perfis",
    resumo: "Perfis de alumínio para móveis, componentes e persianas, com mais de 4.500 itens.",
    local: "Vila Flores – RS", fundacao: "1988",
    slogan: "Grande como as minhas ideias!",
    certificacoes: ["ISO 9001:2015", "ISO 14001:2015"],
    sobre: [
      "Fundada em 1988 em Vila Flores (RS), a Alumiconte nasceu da Esquadrias Conte, dos irmãos Ari e Mauri Conte, que começaram a produzir em alumínio pela falta de fornecedores de componentes.",
      "Hoje produz componentes, perfis e persianas em um único local para os setores moveleiro, industrial e da construção civil. O portfólio passa de 4.500 itens, com processos próprios de anodização, pintura eletrostática e sublimação.",
      "É certificada ISO 9001:2015 e ISO 14001:2015, usa energia 100% renovável, tem estação própria de tratamento de efluentes e oferece assistência técnica especializada para adaptar as soluções aos projetos.",
    ],
    linhas: [
      "Perfis para móveis: puxador, quadro de vidro, trilho de correr e vitrine",
      "Perfis que recebem LED",
      "Coleções de acabamento Madlor (amadeirado) e Pétreo",
      "Coleção Sensorial: perfis ripados para painéis e portas",
      "Componentes para esquadrias e persianas sob medida",
      "Sistemas de esquadrias para construção civil",
    ],
    catalogo: "https://www.alumiconte.com.br/wp-content/uploads/2026/09/Catalogo-Moveleiro_Edicao-5_REV-03_WEB_.pdf",
    catalogosExtras: [{ nome: "Perfis para móveis com LED (PDF)", url: "https://www.alumiconte.com.br/wp-content/uploads/2026/10/FOLDER_PERFIS-DE-LED_WEB_REV-01_.pdf" }],
    site: "https://www.alumiconte.com.br/pt/",
    logo: "logo-alumiconte.webp",
    videos: [{ id: "fgJghjG9kTE", titulo: "Alumiconte – Feita por pessoas" }, { id: "P6fODVi8poY", titulo: "Alumiconte 38 anos" }], // canal oficial no YouTube (autoria conferida)
    fotos: [{ src: "alumiconte-industria.webp", alt: "Vista aérea da Alumiconte" }],
  },
  {
    slug: "glass-house", nome: "Glass House", segmento: "vidros",
    resumo: "Vidros processados em escala industrial para o Brasil e o exterior.",
    sobre: [
      "A Glass House do Brasil Importação e Exportação é referência em vidros processados na América.",
      "São cerca de 50 mil m² de área construída — o maior parque de processamento de vidros do Brasil —, com processos industriais e logísticos avançados para atender os mercados nacional e internacional.",
    ],
    linhas: ["Vidros processados"],
    catalogo: "catalogos/Glass-House.pdf",
    logo: "logo-glass-house.webp",
    fotos: [{ src: "glass-house-industria.webp", alt: "Indústria da Glass House" }],
  },
  {
    slug: "iluminium", nome: "Iluminium", segmento: "iluminacao",
    resumo: "Kits de iluminação LED prontos para a linha de produção de móveis.",
    local: "Caxias do Sul – RS",
    slogan: "Ideias que inspiram. Soluções que iluminam.",
    sobre: [
      "A Iluminium Brasil, de Caxias do Sul (RS), é uma empresa de iluminação LED dedicada aos fabricantes de móveis.",
      "Entrega kits prontos para instalar: fita, fonte e acionamento já conectorizados na medida do móvel, com conectores de encaixe sem solda. Toda a iluminação do móvel sai em um único pedido.",
      "Trabalha lado a lado com cada fábrica, com atendimento próximo e o mesmo padrão em todos os lotes.",
    ],
    linhas: [
      "Fitas LED 12V de 60, 120 e 240 LEDs/m e fita COB de luz contínua",
      "Fitas 110/220V e fita neon",
      "Perfis de alumínio sobrepostos e embutidos, com lentes difusoras",
      "Fontes bivolt",
      "Sensores de porta, presença e touch, inclusive touch para espelho",
      "Temperaturas de cor 3000K, 4000K e 6000K",
    ],
    catalogo: "https://www.iluminiumbrasil.com.br/catalogo.pdf",
    site: "https://www.iluminiumbrasil.com.br/",
    logo: "logo-iluminium.webp",
    logoZoom: 1.25, // o arquivo tem margem transparente; aumenta só este logo
    fotos: [{ src: "iluminium-empresa.webp", alt: "Fachada da Iluminium Brasil", pos: "50% 4%" }],
  },
  {
    slug: "bragagnolo", nome: "Bragagnolo", segmento: "embalagens",
    semCatalogo: true, // a indústria não tem catálogo: o card não mostra "Pedir catálogo"
    resumo: "Papel, papelão ondulado e embalagens, com certificação ISO 9001 e FSC.",
    local: "Faxinal dos Guedes – SC",
    slogan: "Embalando o presente, preservando o futuro.",
    certificacoes: ["ISO 9001:2015", "FSC"],
    sobre: [
      "Com mais de 55 anos de história e sede em Faxinal dos Guedes, no oeste catarinense, a Bragagnolo é referência nacional em papel e embalagens e produz mais de 12 mil toneladas por mês.",
      "O parque industrial é moderno e automatizado, com geração própria de energia (80% vêm de duas termoelétricas e três PCHs da empresa), área própria de reflorestamento e estação de tratamento de efluentes.",
      "A frota própria, com mais de 100 veículos, roda cerca de 50 mil km por dia. A empresa tem certificação ISO 9001:2015, e todo o processo produtivo é certificado FSC.",
    ],
    linhas: [
      "Embalagens de papelão ondulado: caixa normal, telescópica, corte e vinco e envoltório",
      "Papelão ondulado de parede simples e dupla",
      "Papel miolo e test liner de 100 a 210 g/m²",
      "Impressão flexográfica em até 4 cores",
      "Portas de madeira",
    ],
    site: "https://bragagnolo.com.br/",
    logo: "logo-bragagnolo.webp",
    videos: [{ id: "Ko22pVQ9EKw", titulo: "Institucional Bragagnolo" }], // canal oficial no YouTube (autoria conferida)
    fotos: [
      { src: "bragagnolo-industria.webp", alt: "Parque industrial da Bragagnolo" },
      { src: "bragagnolo-transporte.webp", alt: "Frota própria da Bragagnolo" },
    ],
  },
  {
    slug: "alcaplas", nome: "Alcaplas", segmento: "embalagens",
    resumo: "Resinas recicladas, filmes stretch, bobinas e embalagens plásticas.",
    local: "Xanxerê – SC",
    slogan: "Transformar para preservar.",
    certificacoes: ["Selo Verde Senaplas (Abiplast)"],
    sobre: [
      "Sediada em Xanxerê (SC), a Alcaplas é líder em recuperação de plásticos no Sul do Brasil. Transforma resíduos plásticos em polímeros de alta qualidade e fornece resinas e embalagens plásticas para empresas de todo o país.",
      "O parque industrial tem 16.000 m², com mais de 12.000 m² construídos e mais de 200 empregos diretos. Tem capacidade para recuperar mais de 800 toneladas por mês de resinas e transformar cerca de 350 toneladas por mês de embalagens flexíveis de polietileno.",
      "Foi a primeira empresa brasileira a conquistar o Selo Verde Senaplas, da Abiplast. Também oferece gestão de resíduos e logística reversa, com frota própria e rastreabilidade do destino dos materiais.",
    ],
    linhas: [
      "Resinas PEBD, PP e PEAD em todas as cores, inclusive para a indústria moveleira",
      "Linha AllGreen de produtos pós-consumo (PCR)",
      "Filme stretch, lonas e mantas",
      "Bobinas industriais de polietileno com até 2.500 cm de largura",
      "Embalagens e reembalagens industriais",
      "Gestão de resíduos e logística reversa",
    ],
    catalogo: "catalogos/Alcaplas.pdf",
    site: "https://www.alcaplas.com.br/",
    logo: "logo-alcaplas.webp",
    videos: [{ id: "o-5M1wQ3vqE", titulo: "Transformando o plástico. Transformando o futuro." }, { id: "yeJV86R2COA", titulo: "Processo de produção Alcaplas" }], // canal oficial no YouTube (autoria conferida)
    fotos: [
      { src: "alcaplas-industria.webp", alt: "Indústria da Alcaplas" },
      { src: "alcaplas-empresa.webp", alt: "Sede da Alcaplas" },
    ],
  },
  {
    slug: "mmn", nome: "MMN Alumínio", segmento: "perfis",
    resumo: "Perfis, puxadores, trilhos e portas deslizantes em alumínio, da extrusão ao acabamento.",
    local: "São Bento do Sul – SC",
    slogan: "Transformando alumínio em soluções.",
    sobre: [
      "A MMN Indústria de Componentes de Metal, de São Bento do Sul (SC), é especializada na fabricação e comercialização de soluções em alumínio, da extrusão ao acabamento, com extrusora própria.",
      "Tem um parque fabril com mais de 4.000 m² e capacidade produtiva superior a 100 toneladas por mês. Atende a linha de móveis sob medida e as indústrias de móveis seriados, em todo o território nacional e no Mercosul.",
      "Trabalha com materiais certificados e entrega produtos customizados conforme o projeto de cada cliente. Toda a sobra de alumínio da produção vai para a reciclagem.",
    ],
    linhas: [
      "Perfis de alumínio para móveis e painéis",
      "Puxadores e portas deslizantes",
      "Trilhos, prolongadores e complementos",
      "Frentes de gaveta, peças em zamac e fixadores",
      "Barra chata, cantoneiras, vergalhões, perfil U e tubos",
      "Linhas Easy, Elite, Faceal, Pull e Seven",
    ],
    catalogo: "catalogos/MMN.pdf",
    catalogosExtras: [{ nome: "Perfis para portas de vidro (PDF)", url: "catalogos/MMN-Portas.pdf" }],
    site: "https://mmnaluminio.com.br/",
    logo: "logo-mmn.webp",
    videos: [{ id: "-TIuQpvBOdM", titulo: "MMN – Institucional" }], // canal oficial no YouTube (autoria conferida)
    fotos: [],
  },
  {
    // Sem site no ar (benpor.com.br é página provisória). Dados: logo da empresa e registro público do CNPJ.
    slug: "benpor", nome: "Benpor", segmento: "embalagens",
    semCatalogo: true, // a indústria não tem catálogo: o card não mostra "Pedir catálogo"
    resumo: "Soluções em EPS (isopor), fabricadas em Lagoa Vermelha (RS).",
    local: "Lagoa Vermelha – RS", fundacao: "2023",
    slogan: "Qualidade, inovação e soluções.",
    sobre: [
      "A Benpor é uma indústria de EPS (isopor) de Lagoa Vermelha (RS), a mesma cidade da DH Representações, focada em soluções em EPS com qualidade e inovação.",
    ],
    linhas: ["Soluções em EPS (isopor)"],
    logo: "logo-benpor.webp",
    fotos: [],
  },
  {
    slug: "sannypack", nome: "Sannypack", segmento: "embalagens",
    resumo: "Fitas adesivas, fita gomada, filme stretch, cinta de arquear e máquinas de embalagem.",
    local: "Sorocaba – SP",
    slogan: "Entender para solucionar.",
    sobre: [
      "A Sannypack, de Sorocaba (SP), cria soluções em embalagens com qualidade, agilidade e custo-benefício para cada necessidade do negócio, com atendimento em todo o Brasil.",
      "Além das fitas e materiais de embalagem, oferece equipamentos como seladoras automáticas de caixas, dispensadoras de fita gomada, envolvedora de pallet e arqueadoras, com assistência técnica preditiva e corretiva usando peças originais.",
      "A fita personalizada com a marca do cliente une identidade visual e segurança: dificulta violações, porque não pode ser substituída sem ser notada.",
    ],
    linhas: [
      "Fitas adesivas acrílicas e hotmelt, em 48 e 70 mm",
      "Fitas personalizadas com a marca do cliente",
      "Fita gomada de papel kraft, com ou sem reforço",
      "Filme stretch manual",
      "Cinta de arquear PET, manual e para máquinas",
      "Seladoras de caixas, dispensadoras e arqueadoras",
    ],
    catalogo: "catalogos/Sannypack.pdf",
    site: "https://sannypack.com.br/",
    logo: "logo-sannypack.svg",
    fotos: [],
  },
];

// Ordem de exibição (a mesma do site antigo, com a Glass House na frente)
const ORDEM = ["glass-house", "alumiconte", "bragagnolo", "alcaplas", "hd-ferragens", "puxe", "formato", "alpa", "plastiben", "ageplast", "iluminium", "mmn", "benpor", "sannypack"];
REPRESENTADAS.sort((a, b) => ORDEM.indexOf(a.slug) - ORDEM.indexOf(b.slug));

// Peças do roupeiro (foto images/roupeiro/roupeiro-2000.webp).
// x/y = posição do ponto clicável na foto, em % da largura e da altura.
// img = foto de detalhe que aparece ao lado quando a peça é escolhida.
const PECAS = [
  { id: "led", nome: "Iluminação LED", x: 43.75, y: 26.7, img: "zoom-led.webp",
    texto: "A fita de LED e o perfil difusor embaixo das prateleiras: luz contínua, sem pontos aparentes.",
    marcas: ["iluminium", "ageplast"] },
  { id: "trilho-superior", nome: "Trilho superior", x: 50.25, y: 10.6, img: "zoom-trilho-superior.webp",
    texto: "O trilho de plástico no alto do roupeiro, onde correm as guias das portas.",
    marcas: ["alpa"] },
  { id: "puxadores", nome: "Puxadores das gavetas", x: 43.6, y: 61.8, img: "zoom-puxadores.webp",
    texto: "Os puxadores de alça das gavetas, com acabamento metalizado.",
    marcas: ["puxe"] },
  { id: "puxador-bolinha", nome: "Puxador bolinha", x: 56.75, y: 68.8, img: "zoom-puxador-bolinha.webp",
    texto: "O puxador bolinha das gavetas, injetado e com acabamento metalizado.",
    marcas: ["formato"] },
  { id: "corredica", nome: "Corrediça telescópica", x: 38.1, y: 76.3, img: "zoom-corredica.webp",
    texto: "A ferragem que faz a gaveta abrir por inteiro, com deslizamento suave sobre esferas.",
    marcas: ["hd-ferragens"] },
  { id: "vidro", nome: "Vidro, perfil e baguete", x: 64.1, y: 35.8, img: "zoom-vidro.webp",
    texto: "O vidro da porta, o perfil de alumínio que o emoldura e a baguete plástica que prende o vidro no perfil.",
    marcas: ["glass-house", "mmn", "ageplast"] }, // mesma ordem do título: vidro, perfil, baguete
  { id: "sistema-correr", nome: "Sistema de porta de correr", x: 71, y: 88.2, img: "zoom-sistema-correr.webp",
    texto: "A roldana que faz a porta deslizar, com parafuso para regular a altura.",
    marcas: ["plastiben"] },
  { id: "trilho-inferior", nome: "Trilho inferior", x: 50.25, y: 87.3, img: "zoom-trilho-inferior.webp",
    texto: "O trilho de alumínio no chão, por onde as portas correm.",
    marcas: ["mmn"] },
  { id: "embalagem", nome: "Embalagens", rotulo: "Embalagens", x: 88, y: 80.6, img: "zoom-embalagem.webp",
    texto: "A caixa de papelão, a fita adesiva, as cantoneiras de isopor e o filme stretch que protegem o móvel até chegar ao cliente.",
    marcas: ["bragagnolo", "alcaplas", "sannypack", "benpor"] },
];

// ---------------------------------------------------------
// Utilitários
// ---------------------------------------------------------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function formatFone(n) {
  const d = n.replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d[2]} ${d.slice(3, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return n;
}
const tel = (n) => `tel:+55${n.replace(/\D/g, "")}`;
const wa = (n, msg) => `https://wa.me/${n.startsWith("55") ? n : "55" + n}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;
const iniciais = (nome) => nome.split(" ").filter((p) => p.length > 2).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

// Ícones (traço estilo Feather, MIT). WhatsApp: Font Awesome Free, CC BY 4.0.
const ICONS = {
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  chevl: '<polyline points="15 18 9 12 15 6"/>',
  chevr: '<polyline points="9 18 15 12 9 6"/>',
  menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
  close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  glass: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7" y1="13" x2="13" y2="7"/><line x1="11" y1="17" x2="17" y2="11"/>',
  package: '<line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
};
const WHATS_PATH = '<path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>';

function icon(name, extra = "") {
  if (name === "whats") return `<svg class="icon ${extra}" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true">${WHATS_PATH}</svg>`;
  return `<svg class="icon ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

// ---------------------------------------------------------
// Partes comuns
// ---------------------------------------------------------
const EXTENSO = { 1: "Uma", 2: "Duas", 3: "Três", 4: "Quatro", 5: "Cinco", 6: "Seis", 7: "Sete", 8: "Oito", 9: "Nove", 10: "Dez", 11: "Onze", 12: "Doze" };
const porExtenso = (n) => EXTENSO[n] || String(n);
const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Rua Rotary Internacional, 299, Pedregal, Lagoa Vermelha - RS");

function head({ title, description, canonical, base, extraHead = "", image = "/images/og-dh.jpg", noindex = false }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${SITE.nome}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.url}${image}">
<meta name="twitter:card" content="summary_large_image">${noindex ? '\n<meta name="robots" content="noindex">' : ""}
<meta name="theme-color" content="#13213f">
<link rel="icon" href="${base}images/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}css/style.css">
${extraHead}</head>
<body>
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
`;
}

function header(base, home) {
  const h = home ? "" : `${base}index.html`;
  const msg = "Olá! Vim pelo site da DH Representações e gostaria de falar com um representante.";
  return `<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="${base}index.html" aria-label="${SITE.nome}, página inicial">
      <img src="${base}images/logo-dh.webp" alt="${SITE.nome}" width="240" height="178">
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">
      ${icon("menu", "icon-open")}${icon("close", "icon-close")}
    </button>
    <nav class="main-nav" id="menu" aria-label="Menu principal">
      <ul>
        <li><a href="${base}representadas/index.html">Representadas</a></li>
        <li><a href="${h}#a-dh">A DH</a></li>
        <li><a href="${h}#equipe">Equipe</a></li>
        <li><a href="${h}#contato">Contato</a></li>
      </ul>
      <a class="header-phone" href="${tel(SITE.telefone)}">${formatFone(SITE.telefone)}</a>
      <a class="btn btn-whats" href="${wa(SITE.whatsapp, msg)}" target="_blank" rel="noopener">${icon("whats")} WhatsApp</a>
    </nav>
  </div>
</header>
`;
}

function footer(base, home) {
  const h = home ? "" : `${base}index.html`;
  const reps = REPRESENTADAS.map((r) => `<li><a href="${base}representadas/${r.slug}.html">${esc(r.nome)}</a></li>`).join("");
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <img src="${base}images/logo-dh.webp" alt="${SITE.nome}" width="240" height="178" loading="lazy">
      <p class="footer-about">Representação comercial de ${REPRESENTADAS.length} indústrias do setor moveleiro.</p>
      <p>${SITE.endereco}<br>${SITE.cidade}</p>
    </div>
    <div>
      <h2>Navegação</h2>
      <ul>
        <li><a href="${base}representadas/index.html">Representadas</a></li>
        <li><a href="${h}#a-dh">A DH</a></li>
        <li><a href="${h}#equipe">Equipe</a></li>
        <li><a href="${h}#contato">Contato</a></li>
        <li><a href="${base}politica-de-privacidade.html">Política de privacidade</a></li>
      </ul>
    </div>
    <div class="footer-reps">
      <h2>Representadas</h2>
      <ul>${reps}</ul>
    </div>
    <div>
      <h2>Contato</h2>
      <ul>
        <li><a href="${tel(SITE.telefone)}">${formatFone(SITE.telefone)}</a></li>
        <li><a href="${wa(SITE.whatsapp)}" target="_blank" rel="noopener">WhatsApp ${formatFone(SITE.whatsapp.slice(2))}</a></li>
        <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
        <li>${SITE.horario}</li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-base">
    <span>© <span id="ano">${new Date().getFullYear()}</span> ${SITE.nome}</span>
    <a href="${base}politica-de-privacidade.html">Política de privacidade</a>
  </div>
</footer>
<a class="whats-float" href="${wa(SITE.whatsapp, "Olá! Vim pelo site da DH Representações.")}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${icon("whats")}</a>
<script src="${base}js/main.js" defer></script>
</body>
</html>
`;
}

// Logo da representada; sem arquivo de logo, mostra o nome escrito
function logo(r, base, alt = "", eager = false) {
  return r.logo
    ? `<img src="${base}images/representadas/${r.logo}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}${r.logoEscuro ? ` class="logo-on-dark"` : ""}${r.logoZoom ? ` style="transform:scale(${r.logoZoom})"` : ""}>`
    : `<span class="logo-word">${esc(r.nome)}</span>`;
}

// Linha do índice de representadas (home e páginas internas)
function repRow(r, base) {
  const url = `${base}representadas/${r.slug}.html`;
  const onde = [r.local, r.fundacao ? `Desde ${r.fundacao}` : null].filter(Boolean);
  return `<li class="rep-row">
            <a class="rep-tile" href="${url}" tabindex="-1" aria-hidden="true">${logo(r, base)}</a>
            <div class="rep-info">
              <h3><a href="${url}">${esc(r.nome)}</a></h3>
              <p>${esc(r.resumo)}</p>
            </div>
            <p class="rep-where">${onde.map(esc).join("<br>")}</p>
            <div class="rep-act">
              ${r.catalogo ? `<a class="btn btn-line" href="${linkPdf(r.catalogo, base)}" target="_blank" rel="noopener">${icon("download")} Catálogo</a>` : ""}
              <a class="btn btn-text" href="${url}">Ver indústria</a>
            </div>
          </li>`;
}

// Card da home: logo grande, como no site antigo
function repCard(r, base) {
  const url = `${base}representadas/${r.slug}.html`;
  return `<li class="rep-card" data-segment="${r.segmento}">
          <a class="rep-card-logo" href="${url}" tabindex="-1" aria-hidden="true">${logo(r, base)}</a>
          <div class="rep-card-body">
            <span class="tag">${SEGMENTOS[r.segmento].nome}</span>
            <h2><a href="${url}">${esc(r.nome)}</a></h2>
            <p>${esc(r.resumo)}</p>
            <div class="rep-card-act">
              <a class="btn btn-line" href="${url}">Ver indústria</a>
              ${r.catalogo ? `<a class="btn btn-text" href="${linkPdf(r.catalogo, base)}" target="_blank" rel="noopener">${icon("download")} Catálogo</a>` : r.semCatalogo ? "" : `<a class="btn btn-text" href="${wa(SITE.whatsapp, `Olá! Vim pelo site da DH Representações e gostaria de receber o catálogo da ${r.nome}.`)}" target="_blank" rel="noopener">Pedir catálogo</a>`}
            </div>
          </div>
        </li>`;
}

function repIndex(base, lista) {
  return Object.entries(SEGMENTOS).map(([k, s]) => {
    const itens = lista.filter((r) => r.segmento === k);
    if (!itens.length) return "";
    return `<div class="seg-group" id="seg-${k}">
        <h3 class="seg-title">${s.nome} <span>${itens.length} ${itens.length === 1 ? "indústria" : "indústrias"}</span></h3>
        <ul class="rep-list">
          ${itens.map((r) => repRow(r, base)).join("\n          ")}
        </ul>
      </div>`;
  }).join("\n      ");
}

// ---------------------------------------------------------
// O quarto: foto do roupeiro com as peças das representadas
// ---------------------------------------------------------
function panelHtml(p, i, base) {
  const marcas = p.marcas.map((slug) => REPRESENTADAS.find((r) => r.slug === slug)).filter(Boolean);
  return `<figure class="panel-photo"><img src="${base}images/roupeiro/${p.img}" alt="Detalhe: ${esc(p.nome.toLowerCase())}" loading="lazy"></figure>
          <div class="panel-body">
            <div class="panel-head">
              <span class="panel-count">Peça ${i + 1} de ${PECAS.length}</span>
              <span class="panel-nav">
                <button type="button" class="panel-btn" data-step="-1" aria-label="Peça anterior">${icon("chevl")}</button>
                <button type="button" class="panel-btn" data-step="1" aria-label="Próxima peça">${icon("chevr")}</button>
              </span>
            </div>
            <h3>${esc(p.nome)}</h3>
            <p>${esc(p.texto)}</p>
            <ul class="panel-brands">
              ${marcas.map((r) => `<li>
                <a class="panel-logo" href="${base}representadas/${r.slug}.html" tabindex="-1" aria-hidden="true">${logo(r, base)}</a>
                <div><h4><a href="${base}representadas/${r.slug}.html">${esc(r.nome)}</a></h4><p>${esc(r.resumo)}</p></div>
              </li>`).join("")}
            </ul>
            <a class="btn btn-line panel-quote" href="${wa(SITE.whatsapp, `Olá! Vim pelo site da DH Representações e gostaria de um orçamento de ${p.nome.toLowerCase()}.`)}" target="_blank" rel="noopener">${icon("whats")} Pedir orçamento desta peça</a>
          </div>`;
}

// Cartão que abre ao lado do ponto quando o mouse chega perto (computador)
function popHtml(p, base) {
  const marcas = p.marcas.map((slug) => REPRESENTADAS.find((r) => r.slug === slug)).filter(Boolean);
  return `<div class="pop" id="pop-${p.id}">
              <img src="${base}images/roupeiro/${p.img}" alt="" loading="lazy">
              <div class="pop-body">
                <h3>${esc(p.nome)}</h3>
                <p>${esc(p.texto)}</p>
                <ul class="pop-brands">
                  ${marcas.map((r) => `<li><a href="${base}representadas/${r.slug}.html"><span class="pop-logo">${logo(r, base)}</span>${esc(r.nome)}</a></li>`).join("")}
                </ul>
              </div>
            </div>`;
}

function room(base) {
  // O cartão abre para o lado com mais espaço: direita/esquerda e para baixo/cima
  const spots = PECAS.map((p, i) => `<div class="hot" style="left:${p.x}%;top:${p.y}%" data-h="${p.x > 55 ? "l" : "r"}" data-v="${p.y < 35 ? "d" : p.y > 65 ? "u" : "c"}">
            <button type="button" class="spot" data-peca="${p.id}" aria-label="${esc(p.nome)}" aria-controls="pop-${p.id}" aria-expanded="false"></button>${p.rotulo ? `<span class="spot-tag" aria-hidden="true">${esc(p.rotulo)}</span>` : ""}
            ${popHtml(p, base)}
          </div>`).join("\n          ");
  const tpls = PECAS.map((p, i) => `<template data-peca="${p.id}">${panelHtml(p, i, base)}</template>`).join("\n      ");
  return `<div class="room" data-sel="${PECAS[0].id}">
        <div class="room-stage">
          <img class="room-photo" src="${base}images/roupeiro/roupeiro-1000.webp" srcset="${base}images/roupeiro/roupeiro-1000.webp 1000w, ${base}images/roupeiro/roupeiro-2000.webp 2000w" sizes="(min-width: 1180px) 1100px, 100vw" width="2000" height="1117" alt="Roupeiro com portas de correr de vidro em perfil de alumínio, prateleiras iluminadas por fita de LED, gavetas com puxadores e caixas de embalagem ao lado" loading="lazy">
          ${spots}
        </div>
        <div class="room-panel">
          ${panelHtml(PECAS[0], 0, base)}
        </div>
      </div>
      ${tpls}`;
}

// ---------------------------------------------------------
// Home
// ---------------------------------------------------------
function pageHome() {
  const base = "";
  const n = REPRESENTADAS.length;
  const msg = "Olá! Vim pelo site da DH Representações e gostaria de um orçamento.";


  // Equipe: cards com foto; ao escolher um vendedor, mostra as representadas que ele atende
  const slugPessoa = (p) => p.nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");
  // Fotos dos representantes em images/equipe/<slug>.webp (quadradas; o site recorta em círculo).
  const fotoPessoa = (p) => ["jpg", "png", "webp"].map((e) => `images/equipe/${slugPessoa(p)}.${e}`).find((f) => fs.existsSync(path.join(__dirname, f)));
  const iniciaisPessoa = (p) => p.nome.split(" ").filter((w) => w.length > 2).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const repsDe = (p) => (p.atende ? p.atende.map((s) => REPRESENTADAS.find((r) => r.slug === s)).filter(Boolean) : REPRESENTADAS);
  const VENDEDORES = EQUIPE.filter((p) => p.atende), GERENCIA = EQUIPE.filter((p) => !p.atende);
  const teamTabs = VENDEDORES.map((p, i) => {
    const s = slugPessoa(p), foto = fotoPessoa(p);
    return `<button type="button" class="member" role="tab" id="tab-${s}" aria-controls="painel-${s}" aria-selected="false" tabindex="${i === 0 ? 0 : -1}" style="--tone:${i % 3}">
          <span class="member-photo">${foto ? `<img src="${base}${foto}" alt="" loading="lazy">` : `<span aria-hidden="true">${iniciaisPessoa(p)}</span>`}</span>
          <span class="member-name">${esc(p.nome)}</span>
          <span class="member-role">${esc(p.cargo)}</span>
          ${p.regiao ? `<span class="member-region">${esc(p.regiao)}</span>` : ""}
        </button>`;
  }).join("\n        ");
  const teamPanels = VENDEDORES.map((p, i) => {
    const s = slugPessoa(p), nome = primeiroNome(p), reps = repsDe(p);
    const titulo = p.atende ? `Representadas atendidas por ${esc(nome)}` : `${esc(nome)} atende todas as representadas`;
    return `<div class="member-panel" role="tabpanel" id="painel-${s}" aria-labelledby="tab-${s}" tabindex="0" hidden>
        <div class="member-panel-head">
          <div>
            <h3>${titulo}</h3>
            <p>${p.atende ? `${reps.length} ${reps.length === 1 ? "indústria" : "indústrias"}${p.regiao ? ` · ${esc(p.regiao)}` : ""}` : `${esc(p.cargo)} da DH: fale sobre qualquer uma das ${reps.length} indústrias.`}</p>
          </div>
          <div class="member-contacts">
            <a class="btn btn-whats" href="${wa(p.fone, `Olá, ${nome}! Vim pelo site da DH Representações.`)}" target="_blank" rel="noopener">${icon("whats")} Chamar ${esc(nome)}</a>
            <a href="${tel(p.fone)}">${formatFone(p.fone)}</a>
            <a href="mailto:${p.email}">${p.email}</a>
          </div>
        </div>
        <ul class="member-reps">
          ${reps.map((r) => `<li><a href="${base}representadas/${r.slug}.html"><span class="member-rep-logo">${logo(r, base, "")}</span><span>${esc(r.nome)}</span></a></li>`).join("")}
        </ul>
      </div>`;
  }).join("\n      ");

  const options = REPRESENTADAS.map((r) => `<option>${esc(r.nome)}</option>`).join("");

  const jsonld = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: SITE.nome,
    description: `Escritório de representação comercial de ${n} indústrias do setor moveleiro: ferragens, perfis, vidros, iluminação LED e embalagens.`,
    url: SITE.url + "/",
    logo: SITE.url + "/images/logo-dh.png",
    telephone: "+55" + SITE.telefone,
    email: SITE.email,
    address: { "@type": "PostalAddress", streetAddress: "Rua Rotary Internacional, 299 – Pedregal", addressLocality: "Lagoa Vermelha", addressRegion: "RS", addressCountry: "BR" },
    openingHours: "Mo-Fr 08:00-18:00",
  };

  return head({
    title: "Representação comercial para o setor moveleiro | DH Representações",
    description: `Representação comercial de ${n} indústrias do setor moveleiro em Lagoa Vermelha (RS): ferragens, perfis, vidros, LED e embalagens. Peça catálogo e orçamento.`,
    canonical: SITE.url + "/",
    base,
    extraHead: `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n`,
  }) + header(base, true) + `
<main id="conteudo">
  <section class="hero">
    <div class="hero-photo" style="background-image:url('${base}images/escritorio.webp')" aria-hidden="true"></div>
    <div class="wrap hero-inner">
      <h1><span>Venha para</span> <span class="hero-brand">DH Representações</span><span class="visually-hidden">: representação comercial de ${n} indústrias do setor moveleiro.</span></h1>
      <p class="hero-lead">Nós temos a solução para a sua empresa.<br>Conheça nosso trabalho de sucesso!</p>
      <div class="hero-actions">
        <a class="btn btn-whats btn-lg" href="${wa(SITE.whatsapp, msg)}" target="_blank" rel="noopener">${icon("whats")} Pedir orçamento</a>
        <a class="btn btn-ghost btn-lg" href="#a-dh">Conhecer melhor</a>
      </div>    </div>
  </section>

  <section class="section" id="roupeiro">
    <div class="wrap">
      <div class="sec-head">
        <h2>Do trilho ao puxador</h2>
        <p>Um roupeiro reúne peças de várias indústrias, e a DH representa todas elas. <span class="if-mouse">Passe o mouse sobre</span><span class="if-touch">Toque nos</span> pontos da foto para ver quais representadas oferecem cada peça.</p>
      </div>
      ${room(base)}
    </div>
  </section>

  <section class="section section-alu" id="equipe">
    <div class="wrap">
      <div class="sec-head">
        <h2>Equipe comercial</h2>
        <p>Cada representante atende um grupo de indústrias e fala direto com você pelo WhatsApp, telefone ou e-mail.</p>
      </div>
      <div class="team-tabs" role="tablist" aria-label="Equipe comercial">
        ${teamTabs}
      </div>
      <div class="member-panel member-intro" id="painel-intro">
        <h3>Conheça nossos representantes</h3>
        <p>Escolha um nome acima para ver as indústrias que ele atende e os contatos dele.</p>
      </div>
      ${teamPanels}
      <div class="office-contacts">
        <h3>Gerência</h3>
        <ul>
          ${GERENCIA.map((p) => `<li${fotoPessoa(p) ? ' class="has-photo"' : ""}>${fotoPessoa(p) ? `<img class="office-photo" src="${base}${fotoPessoa(p)}" alt="" width="64" height="64" loading="lazy">` : ""}<strong>${esc(p.nome)}</strong><span>${esc(p.cargo)}</span><a href="${wa(p.fone, `Olá, ${primeiroNome(p)}! Vim pelo site da DH Representações.`)}" target="_blank" rel="noopener">${icon("whats")} ${formatFone(p.fone)}</a><a href="mailto:${p.email}">${icon("mail")} ${p.email}</a></li>`).join("")}
        </ul>
      </div>
    </div>
  </section>

  <section class="section" id="a-dh">
    <div class="wrap">
      <div class="about-grid">
        <div class="about-intro">
          <h2>A DH</h2>
          <p class="about-lead">A DH é um escritório de representação comercial em Lagoa Vermelha (RS), com mais de 20 anos de mercado. Ligamos indústrias do setor moveleiro a fábricas de móveis, marcenarias, revendas e distribuidores.</p>
          <p>A DH não fabrica nem vende com marca própria: representa as indústrias, e nossa equipe é o seu contato comercial com cada uma delas.</p>
        </div>
        <dl class="reasons">
          <div><dt>${n} indústrias. Um só contato.</dt><dd>Ferragens, perfis, vidros, iluminação LED e embalagens negociados com a mesma equipe comercial.</dd></div>
          <div><dt>Contato direto</dt><dd>Cada indústria tem representante definido, e você fala direto com ele.</dd></div>
          <div><dt>Catálogos no site</dt><dd>Consulte os catálogos das representadas antes da conversa e chegue sabendo o que procura.</dd></div>
          <div><dt>Indústrias consolidadas</dt><dd>Entre as representadas há fabricantes com décadas de mercado, certificação ISO e grandes parques industriais.</dd></div>
        </dl>
      </div>
      <ul class="proof">
        ${SITE.numeros.map((x) => `<li><strong>${x.valor}</strong><span>${x.texto}</span></li>`).join("")}
        <li><strong>${n}</strong><span>indústrias representadas</span></li>
      </ul>
    </div>
  </section>

  <section class="section section-alu" id="missao">
    <div class="wrap">
      <div class="sec-head"><h2>Missão, visão e valores</h2></div>
      <div class="mvv">
        <div><h3>Missão</h3><p>Encurtar a distância entre fornecedores e clientes, com responsabilidade e comprometimento, valorizando produtos que atendam aos padrões de exigência e sustentabilidade do mercado global.</p></div>
        <div><h3>Visão</h3><p>Evoluir em tecnologia e conhecimento de mercado para atender cada vez melhor clientes e parceiros.</p></div>
        <div><h3>Valores</h3><p>Excelência no trabalho, honestidade e bons valores.</p></div>
      </div>
    </div>
  </section>

  <section class="section section-ink" id="contato">
    <div class="wrap contact-grid">
      <div class="contact-info">
        <h2>Peça um orçamento</h2>
        <p>Diga o que você procura, mesmo sem saber qual indústria fabrica. Nossa equipe indica a representada e o representante certos para o seu pedido.</p>
        <dl class="office">
          <div><dt>Endereço</dt><dd><a href="${mapsUrl}" target="_blank" rel="noopener">${SITE.endereco}<br>${SITE.cidade}</a></dd></div>
          <div><dt>Telefone</dt><dd><a href="${tel(SITE.telefone)}">${formatFone(SITE.telefone)}</a></dd></div>
          <div><dt>WhatsApp</dt><dd><a href="${wa(SITE.whatsapp)}" target="_blank" rel="noopener">${formatFone(SITE.whatsapp.slice(2))}</a></dd></div>
          <div><dt>E-mail</dt><dd><a href="mailto:${SITE.email}">${SITE.email}</a></dd></div>
          <div><dt>Horário</dt><dd>${SITE.horario}</dd></div>
        </dl>
      </div>
      <form class="form" id="form-contato" data-whats="${SITE.whatsapp}" data-email="${SITE.email}" novalidate>
        <div class="field"><label for="f-nome">Nome</label><input id="f-nome" name="nome" type="text" autocomplete="name" required></div>
        <div class="field"><label for="f-empresa">Empresa <span>opcional</span></label><input id="f-empresa" name="empresa" type="text" autocomplete="organization"></div>
        <div class="field"><label for="f-telefone">Telefone ou WhatsApp</label><input id="f-telefone" name="telefone" type="tel" autocomplete="tel" inputmode="tel" required></div>
        <div class="field"><label for="f-cidade">Cidade e estado</label><input id="f-cidade" name="cidade" type="text" autocomplete="address-level2" placeholder="Caxias do Sul, RS" required></div>
        <div class="field full"><label for="f-interesse">Indústria de interesse <span>opcional</span></label>
          <select id="f-interesse" name="interesse"><option value="">Escolha, se já souber</option>${options}<option>Ainda não sei</option></select></div>
        <div class="field full"><label for="f-mensagem">O que você precisa <span>opcional</span></label><textarea id="f-mensagem" name="mensagem" rows="4" placeholder="Produtos, medidas, quantidades e prazo"></textarea></div>
        <div class="field full">
          <button class="btn btn-whats btn-lg btn-block" type="submit">${icon("whats")} Enviar pelo WhatsApp</button>
          <p class="form-alt"><a href="mailto:${SITE.email}" data-mail>Prefiro enviar por e-mail</a></p>
          <p class="form-note">O WhatsApp abre com a sua mensagem pronta; é só confirmar o envio por lá. Seus dados seguem a nossa <a href="politica-de-privacidade.html">política de privacidade</a>.</p>
        </div>
      </form>
    </div>
  </section>
</main>
` + footer(base, true);
}

// Vídeo leve: mostra a capa e só carrega o YouTube (modo privacidade) ao clicar
function videosHtml(r) {
  if (!r.videos || !r.videos.length) return "";
  return `<div class="wrap videos">
      <h2>${r.videos.length > 1 ? "Vídeos" : "Vídeo"} da ${esc(r.nome)}</h2>
      <div class="video-grid v${Math.min(r.videos.length, 2)}">
        ${r.videos.map((v) => `<button type="button" class="video" data-yt="${v.id}" aria-label="Assistir: ${esc(v.titulo)}">
          <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy">
          <span class="video-play" aria-hidden="true"></span>
          <span class="video-title">${esc(v.titulo)}</span>
        </button>`).join("")}
      </div>
    </div>`;
}

// ---------------------------------------------------------
// Página de cada representada
// ---------------------------------------------------------
function pageRep(r) {
  const base = "../";
  const seg = SEGMENTOS[r.segmento];
  const msg = `Olá! Vim pelo site da DH Representações e gostaria de um orçamento de produtos da ${r.nome}.`;
  const vendedores = vendedoresDe(r.slug);

  const facts = [`<div><dt>Segmento</dt><dd>${seg.nome}</dd></div>`];
  if (r.local) facts.push(`<div><dt>Sede</dt><dd>${esc(r.local)}</dd></div>`);
  if (r.fundacao) facts.push(`<div><dt>Fundação</dt><dd>${r.fundacao}</dd></div>`);
  if (r.certificacoes && r.certificacoes.length) facts.push(`<div><dt>Certificações</dt><dd>${r.certificacoes.map(esc).join(", ")}</dd></div>`);

  const actions = [`<a class="btn btn-whats btn-lg" href="${wa(SITE.whatsapp, msg)}" target="_blank" rel="noopener">${icon("whats")} Pedir orçamento</a>`];
  if (r.catalogo) actions.push(`<a class="btn btn-line btn-lg" href="${linkPdf(r.catalogo, base)}" target="_blank" rel="noopener">${icon("download")} Catálogo em PDF</a>`);
  (r.catalogosExtras || []).forEach((c) => actions.push(`<a class="btn btn-line btn-lg" href="${linkPdf(c.url, base)}" target="_blank" rel="noopener">${icon("download")} ${esc(c.nome)}</a>`));
  if (r.site) actions.push(`<a class="btn btn-text" href="${r.site}" target="_blank" rel="noopener">Site da ${esc(r.nome)} ${icon("external")}</a>`);

  const linhas = r.linhas && r.linhas.length
    ? `<h2>Linhas de produtos e serviços</h2>
          <ul class="lines">${r.linhas.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`
    : "";

  const fotos = r.fotos && r.fotos.length
    ? `<div class="gallery g${Math.min(r.fotos.length, 2)}">${r.fotos.map((f) => `<figure><img src="${base}images/representadas/${f.src}" alt="${esc(f.alt)}"${f.pos ? ` style="object-position: ${f.pos}"` : ""} loading="lazy"></figure>`).join("")}</div>`
    : "";

  const mesmas = REPRESENTADAS.filter((o) => o.slug !== r.slug && o.segmento === r.segmento);
  const outras = (mesmas.length >= 2 ? mesmas : REPRESENTADAS.filter((o) => o.slug !== r.slug)).slice(0, 4);
  const outrasTitulo = mesmas.length >= 2 ? `Mais em ${seg.nome.charAt(0).toLowerCase() + seg.nome.slice(1)}` : "Outras representadas";

  return head({
    title: `${r.nome}: representante comercial | DH Representações`,
    description: `${r.resumo} Fale com a DH, representante comercial da marca. Peça catálogo e orçamento.`,
    canonical: `${SITE.url}/representadas/${r.slug}.html`,
    base,
  }) + header(base, false) + `
<main id="conteudo">
  <section class="rep-hero">
    <div class="wrap">
      <nav class="breadcrumb" aria-label="Você está em">
        <ol>
          <li><a href="${base}index.html">Início</a></li>
          <li><a href="${base}representadas/index.html">Representadas</a></li>
          <li aria-current="page">${esc(r.nome)}</li>
        </ol>
      </nav>
      <div class="rep-hero-grid">
        <div class="rep-hero-logo">${logo(r, base, `Logo ${r.nome}`, true)}</div>
        <div>
          <h1>${esc(r.nome)}</h1>
          <p class="rep-hero-lead">${esc(r.resumo)}</p>
          <dl class="facts">${facts.join("")}</dl>
          <div class="rep-hero-actions">${actions.join("\n            ")}</div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap detail">
      <div class="prose">
        <h2>Sobre a ${esc(r.nome)}</h2>
        ${r.sobre.map((p) => `<p>${esc(p)}</p>`).join("\n        ")}
        ${r.slogan ? `<blockquote>${esc(r.slogan)}</blockquote>` : ""}
        ${linhas}
      </div>
      <aside class="buy">
        <h2>${vendedores.length > 1 ? "Representantes" : vendedores.length ? "Representante" : "Representação"} da ${esc(r.nome)}</h2>
        ${vendedores.length ? `<p>${vendedores.length > 1 ? "Os representantes da DH que atendem" : "O representante da DH que atende"} a ${esc(r.nome)}:</p>
        <ul class="buy-team">${vendedores.map((p) => `<li>
          <div><strong>${esc(p.nome)}</strong>${p.regiao ? `<span>${esc(p.regiao)}</span>` : ""}</div>
          <a class="btn btn-whats" href="${wa(p.fone, `Olá, ${primeiroNome(p)}! Vim pelo site da DH Representações e gostaria de um orçamento de produtos da ${r.nome}.`)}" target="_blank" rel="noopener" aria-label="Chamar ${esc(p.nome)} no WhatsApp">${icon("whats")} ${esc(primeiroNome(p))}</a>
        </li>`).join("")}</ul>
        <p class="buy-alt">Ou fale com o escritório:<br><a href="${wa(SITE.whatsapp, msg)}" target="_blank" rel="noopener">WhatsApp ${formatFone(SITE.whatsapp.slice(2))}</a><br><a href="${tel(SITE.telefone)}">${formatFone(SITE.telefone)}</a></p>`
        : `<p>A DH representa a ${esc(r.nome)}. Nossa equipe envia catálogo, condições comerciais e orçamento.</p>
        <a class="btn btn-whats btn-block" href="${wa(SITE.whatsapp, msg)}" target="_blank" rel="noopener">${icon("whats")} Falar no WhatsApp</a>
        <p class="buy-alt"><a href="${tel(SITE.telefone)}">${formatFone(SITE.telefone)}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a></p>`}
      </aside>
    </div>
    ${fotos ? `<div class="wrap">${fotos}</div>` : ""}
    ${videosHtml(r)}
  </section>

  <section class="section section-alu">
    <div class="wrap">
      <div class="sec-head"><h2>${outrasTitulo}</h2></div>
      <ul class="rep-list">
          ${outras.map((o) => repRow(o, base)).join("\n          ")}
      </ul>
    </div>
  </section>
</main>
` + footer(base, false);
}

// ---------------------------------------------------------
// Página com todas as representadas
// ---------------------------------------------------------
function pageRepresentadas() {
  const base = "../";
  const n = REPRESENTADAS.length;
  return head({
    title: `${n} indústrias representadas | DH Representações`,
    description: `As ${n} indústrias representadas pela DH: ferragens, perfis de alumínio, vidros, iluminação LED e embalagens para móveis. Catálogos e contato com o representante.`,
    canonical: SITE.url + "/representadas/",
    base,
  }) + header(base, false) + `
<main id="conteudo">
  <section class="rep-hero">
    <div class="wrap">
      <nav class="breadcrumb" aria-label="Você está em"><ol><li><a href="${base}index.html">Início</a></li><li aria-current="page">Representadas</li></ol></nav>
      <h1>Indústrias representadas</h1>
      <p class="rep-hero-lead">${n} indústrias de ${porExtenso(Object.keys(SEGMENTOS).length).toLowerCase()} segmentos, representadas pela mesma equipe comercial. Abra a página de cada uma ou baixe o catálogo nesta página.</p>
    </div>
  </section>
  <section class="section">
    <div class="wrap">
      <ul class="rep-grid">
        ${REPRESENTADAS.map((r) => repCard(r, base)).join("\n        ")}
      </ul>
    </div>
  </section>
</main>
` + footer(base, false);
}

// ---------------------------------------------------------
// Política de privacidade (texto do site atual, revisado)
// ---------------------------------------------------------
function pagePrivacidade() {
  const base = "";
  return head({
    title: "Política de privacidade | DH Representações",
    description: "Quais dados o site da DH Representações recebe, para que são usados e com quem são compartilhados, conforme a LGPD.",
    canonical: SITE.url + "/politica-de-privacidade.html",
    base,
  }) + header(base, false) + `
<main id="conteudo">
  <section class="rep-hero">
    <div class="wrap">
      <nav class="breadcrumb" aria-label="Você está em"><ol><li><a href="index.html">Início</a></li><li aria-current="page">Política de privacidade</li></ol></nav>
      <h1>Política de privacidade</h1>
    </div>
  </section>
  <section class="section">
    <div class="wrap legal">
      <p>A DH Representações preza pela transparência sobre o tratamento dos seus dados pessoais. Esta política explica, em cumprimento à Lei Geral de Proteção de Dados – LGPD (Lei nº 13.709/18), quais dados este site (dhrepresentacoes.com.br) recebe, para que são usados e com quem são compartilhados.</p>

      <h2>Quais dados recebemos?</h2>
      <p>O site não tem cadastro nem área de login. Recebemos apenas os dados que você decide nos enviar pelo formulário de contato: nome, empresa, telefone, cidade, a representada de interesse e a sua mensagem.</p>
      <p>Ao enviar o formulário, o site abre o WhatsApp (ou o seu programa de e-mail) com a mensagem já escrita. Os dados só chegam até nós se você confirmar o envio por lá. O próprio site não guarda nenhuma cópia.</p>

      <h2>Para que usamos os dados?</h2>
      <p>Usamos os seus dados somente para responder ao seu pedido de contato, catálogo ou orçamento, e para encaminhá-lo ao representante responsável pela indústria ou pela região informada. Não vendemos nem comercializamos nenhuma informação recebida.</p>
      <p>Qualquer uso para finalidade diferente dessa será feito somente com a sua autorização prévia.</p>

      <h2>Serviços de terceiros</h2>
      <p>Algumas partes do site dependem de serviços externos, que têm políticas de privacidade próprias:</p>
      <ul>
        <li>WhatsApp (Meta), quando você envia o formulário ou clica num botão de WhatsApp;</li>
        <li>YouTube (Google), somente quando você clica para assistir a um vídeo, em modo de privacidade aprimorada;</li>
        <li>Google Fonts, que entrega as fontes usadas no texto do site;</li>
        <li>Google Maps, quando você clica no endereço do escritório;</li>
        <li>Sites das representadas, quando você abre um catálogo ou a página de uma empresa.</li>
      </ul>

      <h2>Cookies</h2>
      <p>Este site não usa cookies próprios nem ferramentas de rastreamento ou de publicidade. Os serviços de terceiros listados acima podem usar cookies quando você interage com eles.</p>

      <h2>Seus direitos</h2>
      <p>Você pode pedir a qualquer momento a confirmação, a correção ou a exclusão dos dados que nos enviou, pelos contatos no final desta página.</p>

      <h2>Atualizações desta política</h2>
      <p>A DH Representações se reserva o direito de alterar esta política sempre que necessário, visando oferecer mais segurança e conveniência. Recomendamos que você a consulte periodicamente.</p>

      <h2>Contato</h2>
      <p>Em caso de dúvidas ou solicitações sobre esta política, entre em contato pelo e-mail <a href="mailto:${SITE.email}">${SITE.email}</a> ou pelo telefone <a href="${tel(SITE.telefone)}">${formatFone(SITE.telefone)}</a>.</p>
    </div>
  </section>
</main>
` + footer(base, false);
}

const HTACCESS_EXTRA = `# https e domínio sem www
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTPS} off [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteRule ^ https://dhrepresentacoes.com.br%{REQUEST_URI} [L,R=301]
</IfModule>

# Compressão
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript image/svg+xml application/xml
</IfModule>

# Cache: imagens 1 ano, CSS/JS 1 semana, HTML sempre atualizado
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/webp "access plus 1 year"
ExpiresByType image/jpeg "access plus 1 year"
ExpiresByType image/png "access plus 1 year"
ExpiresByType image/svg+xml "access plus 1 year"
ExpiresByType text/css "access plus 1 week"
ExpiresByType application/javascript "access plus 1 week"
ExpiresByType text/html "access plus 0 seconds"
</IfModule>
`;

// Página de erro 404: caminhos absolutos porque pode ser servida em qualquer endereço
function page404() {
  const base = "/";
  return head({ title: "Página não encontrada | DH Representações", description: "Página não encontrada.", canonical: SITE.url + "/404.html", base, noindex: true })
    + header(base, false) + `
<main id="conteudo">
  <section class="rep-hero">
    <div class="wrap">
      <h1>Página não encontrada</h1>
      <p class="rep-hero-lead">O endereço pode ter mudado com o site novo. Veja as representadas ou fale com a gente pelo WhatsApp.</p>
      <div class="rep-hero-actions">
        <a class="btn btn-line" href="/representadas/index.html">Ver representadas</a>
        <a class="btn btn-whats" href="${wa(SITE.whatsapp, "Olá! Vim pelo site da DH Representações.")}" target="_blank" rel="noopener">${icon("whats")} Falar no WhatsApp</a>
      </div>
    </div>
  </section>
</main>
` + footer(base, false);
}

// ---------------------------------------------------------
// .htaccess — redireciona os links antigos do WordPress
// ---------------------------------------------------------
function htaccess() {
  const linhas = REPRESENTADAS.map((r) => `Redirect 301 /${r.slug}/ /representadas/${r.slug}.html`);
  linhas.push("Redirect 301 /politicas-de-privacidade/ /politica-de-privacidade.html");
  linhas.push("Redirect 301 /sample-page/ /");
  return `# Redirecionamentos dos endereços antigos (WordPress) para o site novo\n# Mantém o Google e links salvos funcionando.\n${linhas.join("\n")}\n\nErrorDocument 404 /404.html\n\n${HTACCESS_EXTRA}`;
}

// ---------------------------------------------------------
// Gera os arquivos
// ---------------------------------------------------------
const out = __dirname;
const write = (rel, content) => {
  const file = path.join(out, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
  console.log("gerado:", rel);
};

write("index.html", pageHome());
REPRESENTADAS.forEach((r) => write(`representadas/${r.slug}.html`, pageRep(r)));
write("representadas/index.html", pageRepresentadas());
write("politica-de-privacidade.html", pagePrivacidade());
write("404.html", page404());
write(".htaccess", htaccess());
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE.url}/</loc></url>
  <url><loc>${SITE.url}/representadas/</loc></url>
${REPRESENTADAS.map((r) => `  <url><loc>${SITE.url}/representadas/${r.slug}.html</loc></url>`).join("\n")}
  <url><loc>${SITE.url}/politica-de-privacidade.html</loc></url>
</urlset>
`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
