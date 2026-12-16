/* ==========================================================
   Bello Império · tudo o que é dado da loja fica aqui.
   Troque os campos marcados com TROCAR antes de publicar.
   ========================================================== */
window.BELLO = {
  nome: 'Bello Império',
  instagram: 'bello.imperio67',
  // TROCAR: número com DDI + DDD, só dígitos (ex.: 5567999998888)
  whatsapp: '5567000000000',
  whatsappTexto: '(67) 0 0000-0000',               // TROCAR: como o número aparece na tela
  mensagem: 'Olá! Vi o site da Bello Império e quero um orçamento de móveis planejados.',
  endereco: 'Endereço do showroom',                // TROCAR
  horario: 'Seg. a sex. · 8h às 18h · Sáb. 8h às 12h', // TROCAR

  /* Projetos do portfólio.
     art = desenho do placeholder (kitchen, closet, bedroom, living, office, bath, gourmet, detail)
     fotos = caminhos das fotos reais (quando houver). Enquanto vazio, mostra o placeholder.
     tamanho = 'tall' | 'wide' | '' (formato do card na grade) */
  projetos: [
    { titulo: 'Cozinha Freijó & Off-white', cat: 'cozinha', art: 'kitchen', tamanho: 'tall',
      tipo: 'Residencial', area: 'Cozinha integrada', fotos: [],
      desc: 'Marcenaria em freijó com portas off-white, torre quente embutida e ilha com cooktop. Iluminação em LED sob os aéreos.',
      materiais: 'MDF Freijó, laca off-white fosca, puxador cava' },
    { titulo: 'Closet Casal em Vidro Reflecta', cat: 'closet', art: 'closet', tamanho: '',
      tipo: 'Residencial', area: 'Closet', fotos: [],
      desc: 'Portas de vidro reflecta bronze com perfil preto, gaveteiros com divisórias de veludo e iluminação por sensor.',
      materiais: 'Vidro reflecta bronze, MDF Nogueira, perfil alumínio preto' },
    { titulo: 'Suíte Master Nogueira', cat: 'dormitorio', art: 'bedroom', tamanho: '',
      tipo: 'Residencial', area: 'Dormitório', fotos: [],
      desc: 'Cabeceira estofada integrada a painel de marcenaria, criados suspensos e guarda-roupa de portas de correr.',
      materiais: 'MDF Nogueira, estofado linho, ferragem com amortecimento' },
    { titulo: 'Living com Painel Ripado', cat: 'sala', art: 'living', tamanho: 'wide',
      tipo: 'Residencial', area: 'Sala de estar', fotos: [],
      desc: 'Painel ripado do piso ao teto escondendo a porta do lavabo, rack suspenso e nichos com LED.',
      materiais: 'MDF Carvalho, ripado 4 cm, LED 3000K' },
    { titulo: 'Home Office Grafite', cat: 'office', art: 'office', tamanho: 'tall',
      tipo: 'Residencial', area: 'Home office', fotos: [],
      desc: 'Bancada em L com gaveteiro, estante com portas basculantes e passa-cabos escondido.',
      materiais: 'MDF Grafite, Carvalho, aço preto' },
    { titulo: 'Cozinha Verde Oliva', cat: 'cozinha', art: 'kitchen', tamanho: '',
      tipo: 'Residencial', area: 'Cozinha', fotos: [],
      desc: 'Cozinha em L com portas verde oliva, prateleiras abertas em madeira e paneleiro de gavetões.',
      materiais: 'Laca verde oliva, MDF Freijó, puxador latão' },
    { titulo: 'Área Gourmet Integrada', cat: 'sala', art: 'gourmet', tamanho: '',
      tipo: 'Residencial', area: 'Área gourmet', fotos: [],
      desc: 'Bancada com churrasqueira, adega climatizada embutida e armários resistentes à umidade.',
      materiais: 'MDF BP ultra, Carvalho, quartzo' },
    { titulo: 'Recepção Corporativa', cat: 'office', art: 'office', tamanho: 'wide',
      tipo: 'Corporativo', area: 'Recepção', fotos: [],
      desc: 'Balcão de recepção com frente ripada, logo retroiluminado e armários de apoio.',
      materiais: 'MDF Freijó, ripado, acrílico' },
    { titulo: 'Closet Aberto Carvalho', cat: 'closet', art: 'closet', tamanho: '',
      tipo: 'Residencial', area: 'Closet', fotos: [],
      desc: 'Closet aberto com sapateira iluminada, ilha central de gavetas e espelho de corpo inteiro.',
      materiais: 'MDF Carvalho, vidro fumê, LED linear' },
  ],

  ambientes: [
    { nome: 'Cozinhas', art: 'kitchen', txt: 'Torres quentes, ilhas, paneleiros e cada eletro no lugar certo.' },
    { nome: 'Closets', art: 'closet', txt: 'Cabides, gavetas e sapateiras desenhados para o que você tem.' },
    { nome: 'Dormitórios', art: 'bedroom', txt: 'Cabeceiras, guarda-roupas e criados que deixam o quarto em paz.' },
    { nome: 'Salas & Home', art: 'living', txt: 'Painéis, racks e estantes que viram parte da arquitetura.' },
    { nome: 'Home Office', art: 'office', txt: 'Trabalho organizado, cabos escondidos e postura em dia.' },
    { nome: 'Banheiros', art: 'bath', txt: 'Gabinetes resistentes à umidade e espelheiras com LED.' },
    { nome: 'Área Gourmet', art: 'gourmet', txt: 'Para receber: adega, bancada e armários de apoio.' },
  ],

  acabamentos: [
    { nome: 'Freijó', a: '#a8794b', b: '#7d5532', c: '#c39463', desc: 'Madeira clara e dourada, com veio marcado. Aquece qualquer ambiente.' },
    { nome: 'Carvalho', a: '#b9946a', b: '#94704b', c: '#d2b089', desc: 'Tom natural e equilibrado. Combina com quase tudo.' },
    { nome: 'Nogueira', a: '#6a4630', b: '#4a2f1f', c: '#86603f', desc: 'Profundo e elegante. Ideal para suítes e livings mais intimistas.' },
    { nome: 'Off-white', a: '#e9e2d6', b: '#d6ccbc', c: '#f5f0e8', desc: 'Limpo e luminoso. Amplia o espaço e deixa a madeira em destaque.' },
    { nome: 'Grafite', a: '#46423e', b: '#2f2c2a', c: '#5a5550', desc: 'Sóbrio e contemporâneo. Contraste bonito com metais e madeira.' },
    { nome: 'Verde oliva', a: '#6f7256', b: '#545740', c: '#868a6a', desc: 'A cor do momento: acolhedora, natural e cheia de personalidade.' },
  ],
};
