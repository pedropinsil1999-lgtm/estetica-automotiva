/* TUDO que muda de uma bicicletaria para outra fica aqui.
   Marca, endereço, telefone, preços e prazos são FICTÍCIOS: troque antes de publicar. */
window.LOJA = {
  nome: "Pé de Vela",
  whatsapp: "5500000000000",            // 55 + DDD + número, só dígitos
  telefone: "(00) 00000-0000",
  instagram: "https://instagram.com/",
  cidade: "Volta Redonda",
  endereco: "Rua do Exemplo, 52, Volta Redonda, RJ",
  mapa: "https://www.google.com/maps/search/?api=1&query=Volta+Redonda+RJ",
  mensagem: "Oi! Vim pelo site e queria um orçamento para a minha bike.",

  // 0 = domingo ... 6 = sábado. null = fechado.
  horarios: [null, ["08:30", "18:30"], ["08:30", "18:30"], ["08:30", "18:30"], ["08:30", "18:30"], ["08:30", "18:30"], ["08:30", "13:00"]],

  // O cliente não sabe o nome do serviço, ele sabe o sintoma. "foco" = peças que saltam da bancada: [x, y] em mm a partir do centro.
  sintomas: [
    { fala: "Faz um clec a cada pedalada", causa: "Quase sempre é folga no movimento central ou no pedivela. Rodar assim gasta o eixo.", servico: "Movimento central e pedivela", preco: 60, prazo: "No mesmo dia",
      foco: { coroa: [-125, 10], pedivela: [118, -52], pedal: [215, 50] }, cabe: [620, 330] },
    { fala: "A marcha pula sozinha", causa: "Corrente esticada ou câmbio fora de ponto. Trocar a corrente cedo salva o cassete, que custa bem mais.", servico: "Regulagem de câmbio e corrente", preco: 50, prazo: "No mesmo dia",
      foco: { corrente: [0, 95], cassete: [-175, -120], cambio: [60, -110] }, cabe: [640, 470] },
    { fala: "O freio chia ou não segura", causa: "Sapata vidrada, cabo oxidado ou os dois. É o único defeito que não dá para deixar para depois.", servico: "Sapatas, cabos e regulagem", preco: 35, prazo: "Na hora",
      foco: { freio_t: [-190, 25], freio_d: [-65, 25], cabos: [130, 0] }, cabe: [580, 360] },
    { fala: "A roda está bamba", causa: "Raio solto ou aro empenado. A gente centra raio por raio até a roda girar reta.", servico: "Centragem de roda", preco: 45, prazo: "No mesmo dia",
      foco: { roda_d: [0, 0] }, cabe: [760, 740] },
    { fala: "O guidão vira duro", causa: "Rolamento da caixa de direção seco ou marcado. Limpeza e graxa nova costumam resolver.", servico: "Caixa de direção", preco: 50, prazo: "1 dia",
      foco: { direcao: [-130, 0], garfo: [90, 0] }, cabe: [480, 620] },
    { fala: "Dói depois de meia hora", causa: "Não é falta de costume. É selim, altura ou alcance errado para o seu corpo.", servico: "Ajuste de posição", preco: 120, prazo: "Com hora marcada",
      foco: { selim: [-170, 0], guidao: [170, 0] }, cabe: [680, 360] },
    { fala: "A pintura já era", causa: "Quadro bom merece segunda vida: remoção, tratamento da ferrugem, tinta e verniz.", servico: "Pintura de quadro e garfo", preco: 380, prazo: "10 dias",
      foco: { quadro: [0, 0] }, cabe: [960, 680] },
  ],

  revisoes: { nomes: ["Rápida", "Completa", "Geral"], precos: [90, 190, 340], prazos: ["Na hora", "1 dia", "3 dias"],
    itens: [ // quantos planos incluem o item, a partir do mais completo
      ["Regulagem de freios e marchas", 3], ["Calibragem e aperto geral", 3], ["Lubrificação da corrente", 3],
      ["Limpeza da transmissão", 2], ["Centragem das duas rodas", 2],
      ["Cubos, direção e movimento central abertos e engraxados", 1], ["Cabos e conduítes novos", 1] ] },

  // fundo e texto da página inteira acompanham a cor do quadro
  cores: [
    { id: "", nome: "Urucum", chip: "#C4210F", fundo: "#9CCBE8", tinta: "#0E1A24", letra: "#F3E9D2" },
    { id: "verde", nome: "Bandeira", chip: "#0F7A44", fundo: "#F4B3C2", tinta: "#1F0F18", letra: "#F3E9D2" },
    { id: "amarelo", nome: "Ipê", chip: "#F2AE0C", fundo: "#1E4C9A", tinta: "#FFF6E0", letra: "#1A1405" },
    { id: "azul", nome: "Anil", chip: "#1A45A8", fundo: "#F3B62B", tinta: "#1A1405", letra: "#F3E9D2" },
    { id: "creme", nome: "Tapioca", chip: "#F1E6CB", fundo: "#A83720", tinta: "#FFF6E8", letra: "#A83720" },
  ],
};
