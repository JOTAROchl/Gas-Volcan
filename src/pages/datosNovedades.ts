export interface Regalo {
  nombre: string
  imagen: string
}

export interface Novedad {
  id: number
  titulo: string
  imagen: string
  imagenAlt?: string
  resumen: string
  detalle: string
  etiqueta?: string
  video?: string
  regalos?: Regalo[]
}

const novedades: Novedad[] = [
  {
    id: 1,
    titulo: 'Cómo almacenar un cilindro de gas de forma segura',
    imagen: '/images/AlmGasDeFormSeg.jpg',
    resumen:
      'Recomendaciones simples para mantener tu cilindro en buenas condiciones.',
    detalle:
      'Mantén el cilindro siempre en posición vertical, en un lugar ventilado, protegido del sol directo y lejos de fuentes de calor. No lo guardes en sótanos ni intentes repararlo por tu cuenta. Ante cualquier olor extraño, cierra la válvula, ventila el lugar y comunícate con un servicio autorizado.',
  },
  {
    id: 2,
    titulo: 'Elige el formato adecuado para tu hogar',
    imagen: '/images/FormatoAdecuado.jpg',
    resumen: 'Compara formatos según tu consumo y rutina.',
    detalle:
      'Para consumos ocasionales, el formato de 5 kg puede ser suficiente. Las familias que cocinan diariamente suelen preferir 11 o 15 kg, mientras que un negocio o un hogar grande puede necesitar 45 kg. Observa tu frecuencia de recambio y pide orientación antes de decidir.',
  },
  {
    id: 3,
    titulo: 'Regalo en tu primera compra',
    imagen: '/images/BolsaDeTelaMasLogo.jpg',
    resumen:
      'En tu primera compra podrás elegir una bolsa de tela o una alcancía de la marca.',
    detalle:
      'Queremos acompañarte también fuera de casa. En tu primera compra puedes elegir uno de estos dos regalos: una bolsa de tela reutilizable o una alcancía de Gas El Volcán.',
    regalos: [
      { nombre: 'Bolsa de tela', imagen: '/images/BolsaDeTelaMasLogo.jpg' },
      { nombre: 'Alcancía', imagen: '/images/AlcanciaMasLogo.jpg' },
    ],
  },
  {
    id: 4,
    titulo: 'Creamos un comercial para presentar Gas El Volcán',
    imagen: '/images/previewComercialGEV.jpg',
    imagenAlt: 'Comercial de Gas El Volcán en una cocina familiar',
    resumen:
      'Una pieza audiovisual para acercar la identidad del emprendimiento y dar a conocer sus productos.',
    detalle:
      'Creamos este comercial para presentar Gas El Volcán de una forma cercana y fácil de recordar. La pieza busca dar a conocer la identidad del emprendimiento y mostrar cómo sus productos se relacionan con necesidades cotidianas del hogar. También complementa la información del catálogo con un formato audiovisual breve, que permite comunicar el proyecto a clientes y a la comunidad. El comercial forma parte de la presentación institucional del emprendimiento; para consultar precios, disponibilidad o condiciones de entrega, revisa el catálogo o contáctanos directamente.',
    etiqueta: 'Comercial institucional',
    video: '/video/comercial%20gas%20el%20volc%C3%A1n.mp4',
  },
]

export default novedades
