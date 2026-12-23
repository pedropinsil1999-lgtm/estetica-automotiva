/* ==========================================================================
   DADOS DA CASSIANI
   Campo vazio ("") não aparece no site. Assim nada fica quebrado nem inventado
   enquanto a informação real não chega.
   ========================================================================== */
window.SITE = {
  // Só números, com 55 + DDD. Ex.: "5524999999999".
  // Enquanto estiver vazio, todos os botões abrem o Direct do Instagram.
  whatsapp: "",
  instagram: "cassianimiranda_estetica",

  cidade: "",      // "Volta Redonda, RJ"
  endereco: "",    // "Rua Tal, 123, sala 4, Centro"
  mapa: "",        // link do Google Maps
  horarios: [],    // [["Segunda a sexta", "9h às 19h"], ["Sábado", "9h às 13h"]]

  // Foto real da Cassiani, vertical. Ex.: "assets/img/cassiani.webp"
  foto: "",
  // Formação ou registro profissional. Ex.: "Esteticista e cosmetóloga, formada pela ..."
  formacao: "",

  // Só depoimentos reais e autorizados. A seção aparece sozinha quando houver um.
  depoimentos: [], // [{ texto: "...", nome: "Ana P." }]
};
