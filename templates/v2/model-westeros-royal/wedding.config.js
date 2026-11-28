/**
 * Configuración de la Invitación · Westeros Royal (Edición Cine HBO)
 * Edita este archivo para personalizar nombres, fechas, lugares, música y WhatsApp.
 */
window.WEDDING_CONFIG = {
  couple: {
    bride: "Elara",
    groom: "Damián",
    fullBride: "Lady Elara Stark",
    fullGroom: "Lord Damián Targaryen",
    parentsBride: ["Lord Eddard Stark", "Lady Catelyn Stark"],
    parentsGroom: ["Príncipe Rhaegar Targaryen", "Lady Lyanna Stark"],
    hashtag: "#ElaraYDamián"
  },
  event: {
    date: "2027-06-12T17:00:00-04:00",
    city: "Sucre, Bolivia",
    dressCode: {
      type: "Etiqueta Nocturna · Black Tie",
      description: "Traje oscuro o vestido largo. Terciopelo, seda y tonos profundos de invierno y fuego.",
      colors: [
        { name: "Obsidiana", hex: "#14161B" },
        { name: "Burdeos Real", hex: "#6B1B1E" },
        { name: "Acero Valyrio", hex: "#4D5F72" },
        { name: "Verde Bosque", hex: "#1F3027" },
        { name: "Oro Champaña", hex: "#C8AD7E" }
      ]
    }
  },
  ceremony: {
    name: "Capilla de Santa Aurelia",
    time: "17:00",
    address: "Calle de los Arcos 124, Centro Histórico, Sucre",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Capilla+de+Santa+Aurelia+Sucre+Bolivia"
  },
  reception: {
    name: "Hacienda Los Almendros",
    time: "19:30",
    address: "Camino a Yotala km 4, Sucre",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Hacienda+Los+Almendros+Yotala+Sucre+Bolivia"
  },
  timeline: [
    { num: "01", time: "16:30", title: "Apertura del Atrio", note: "Bienvenida con cuarteto de cuerdas y recepción de invitados." },
    { num: "02", time: "17:00", title: "Ceremonia de Unión", note: "Intercambio de votos y bendición de ambas casas." },
    { num: "03", time: "18:15", title: "Cóctel de Honor", note: "Vinos de altura al atardecer en los jardines." },
    { num: "04", time: "19:30", title: "Gran Banquete", note: "Cena a la luz de las velas en el salón principal." },
    { num: "05", time: "21:15", title: "Primer Baile", note: "Vals de apertura y brindis real de los novios." },
    { num: "06", time: "22:30", title: "Celebración Nocturna", note: "Música y fiesta hasta el amanecer." }
  ],
  lodging: [
    { name: "Posada del Aljibe", detail: "A 6 min a pie · Código: LOBODRAGON", url: "https://www.google.com/maps/search/?api=1&query=Posada+del+Aljibe+Sucre+Bolivia" },
    { name: "Casa de los Arcos", detail: "Centro Histórico · Código: CRONICA27", url: "https://www.google.com/maps/search/?api=1&query=Casa+de+los+Arcos+Sucre+Bolivia" },
    { name: "Mirador de la Recoleta", detail: "A 10 min de la hacienda · Código: CORTE2027", url: "https://www.google.com/maps/search/?api=1&query=Mirador+de+la+Recoleta+Sucre+Bolivia" }
  ],
  gifts: {
    bank: "Banco Unión S.A.",
    accountHolder: "Elara Stark Salvatierra",
    accountNumber: "1000-4827-3391",
    alias: "STARK.TARGARYEN.27"
  },
  gallery: [
    { src: "./assets/couple-cinematic.jpg", alt: "Retrato de boda de Elara y Damián en catedral iluminada por velas.", caption: "Elara & Damián · Promesa de Hielo y Fuego" },
    { src: "./assets/hero-dragon-fortress.jpg", alt: "Dragón oscuro sobrevolando fortaleza medieval bajo niebla y brasas.", caption: "Fuego y Sangre · La Fortaleza" },
    { src: "./assets/dragon-spire-editorial.jpg", alt: "Dragón rodeando la aguja gótica entre la bruma del amanecer.", caption: "La Aguja de Poniente" },
    { src: "./assets/banquet-candles.jpg", alt: "Gran salón de piedra medieval vestido con cientos de velas doradas.", caption: "El Salón del Banquete Real" },
    { src: "./assets/wax-seal-obsidian.jpg", alt: "Sello de lacre burdeos y pan de oro sobre papel negro.", caption: "El Sello Real de la Unión" }
  ],
  rsvp: {
    whatsappPhone: "+59171234567",
    deadlineLabel: "15 de mayo de 2027"
  },
  audio: {
    // Coloca tu canción descargada de Game of Thrones como "westeros-theme.mp3" en shared_assets/audio/
    primarySrc: "../../../shared_assets/audio/westeros-theme.mp3",
    fallbackSrc: "../../../shared_assets/audio/A Thousand Years — Christina Perri  Sub. Español  Lyrics - cherry subs.mp3",
    title: "Truth · Ramin Djawadi"
  }
};
