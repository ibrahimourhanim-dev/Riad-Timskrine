export type RoomStatus = "disponible" | "occupee" | "maintenance"

export type Room = {
  id: string
  name: string
  slug: string
  image: string
  images?: string[]
  shortDescription: string
  description: string
  pricePerNight: number // en EUR
  capacity: number
  size: number // m2
  bed: string
  status: RoomStatus
  amenities: string[]
}

export type ReservationStatus = "confirmee" | "en_attente" | "annulee"

export type Reservation = {
  id: string
  reference: string
  clientId: string
  clientName: string
  roomId: string
  roomName: string
  checkIn: string // ISO
  checkOut: string // ISO
  guests: number
  nights: number
  total: number
  status: ReservationStatus
  createdAt: string
}

export type Client = {
  id: string
  name: string
  email: string
  phone: string
  country: string
  stays: number
  totalSpent: number
  since: string
}

export type Message = {
  id: string
  name: string
  email: string
  subject: string
  content: string
  date: string
  read: boolean
}

export type Testimonial = {
  id: string
  name: string
  country: string
  rating: number
  date: string
  text: string
}

export const rooms: Room[] = [
  {
    id: "room-1",
    name: "Chambre Lits Jumeaux – Vue sur Jardin (N°1)",
    slug: "lits-jumeaux-jardin-1",
    image: "/images/room-jardin.png",
    images: ["/images/room-jardin.png", "/images/about-riad.png", "/images/gallery-6.png", "/images/hero-riad.png"],
    shortDescription: "Deux lits simples séparés avec vue apaisante sur le jardin (Chambre N°1).",
    description:
      "Première chambre avec 2 lits simples séparés ouvrant sur les jardins fleuris du riad. Décoration berbère authentique, textiles tissés main et ambiance zen dans la vallée de l'Ourika.",
    pricePerNight: 90,
    capacity: 2,
    size: 22,
    bed: "2 lits simples",
    status: "disponible",
    amenities: ["Climatisation", "Vue jardin", "Wifi", "Petit-déjeuner"],
  },
  {
    id: "room-2",
    name: "Chambre Lits Jumeaux – Vue sur Jardin (N°2)",
    slug: "lits-jumeaux-jardin-2",
    image: "/images/room-jardin.png",
    images: ["/images/room-jardin.png", "/images/gallery-3.png", "/images/gallery-7.png"],
    shortDescription: "Deux lits simples séparés avec vue apaisante sur le jardin (Chambre N°2).",
    description:
      "Deuxième chambre avec 2 lits simples séparés, au calme face aux jardins fleuris. Calme absolu, décoration artisanale et confort moderne.",
    pricePerNight: 90,
    capacity: 2,
    size: 22,
    bed: "2 lits simples",
    status: "disponible",
    amenities: ["Climatisation", "Vue jardin", "Wifi", "Petit-déjeuner"],
  },
  {
    id: "room-3",
    name: "Chambre Double – Vue sur Piscine",
    slug: "double-vue-piscine",
    image: "/images/room-piscine.png",
    images: ["/images/room-piscine.png", "/images/gallery-1.png", "/images/gallery-8.png", "/images/hero-riad.png"],
    shortDescription: "1 canapé-lit et 1 grand lit double, vue directe sur la piscine.",
    description:
      "Une chambre lumineuse avec un canapé-lit et un grand lit double, ouvrant directement sur la piscine et la terrasse ensoleillée. Salle de bain en tadelakt et terrasse privée.",
    pricePerNight: 120,
    capacity: 2,
    size: 28,
    bed: "1 canapé-lit + 1 lit double",
    status: "disponible",
    amenities: ["Climatisation", "Vue piscine", "Terrasse privée", "Wifi", "Petit-déjeuner"],
  },
  {
    id: "room-4",
    name: "Chambre Double – Vue sur Jardin",
    slug: "double-vue-jardin",
    image: "/images/room-jardin.png",
    images: ["/images/room-jardin.png", "/images/gallery-2.png", "/images/about-riad.png"],
    shortDescription: "1 canapé-lit et 1 grand lit double, entourés de verdure et d'oliviers.",
    description:
      "Une chambre paisible avec un canapé-lit et un grand lit double, entourée d'oliviers et d'orangers. Décoration berbère authentique et fenêtres ouvrant sur les jardins fleuris du riad.",
    pricePerNight: 100,
    capacity: 2,
    size: 24,
    bed: "1 canapé-lit + 1 lit double",
    status: "disponible",
    amenities: ["Climatisation", "Vue jardin", "Wifi", "Petit-déjeuner"],
  },
  {
    id: "room-5",
    name: "Chambre Lits Jumeaux – Vue sur Piscine",
    slug: "lits-jumeaux-piscine",
    image: "/images/room-piscine.png",
    images: ["/images/room-piscine.png", "/images/gallery-1.png", "/images/gallery-4.png"],
    shortDescription: "Deux lits simples avec vue sur la piscine et la terrasse du riad.",
    description:
      "Une chambre fraîche et élégante avec deux lits simples séparés, offrant une vue directe sur la piscine. Parfaite pour deux amis ou collègues souhaitant profiter du calme de l'Ourika.",
    pricePerNight: 105,
    capacity: 2,
    size: 26,
    bed: "2 lits simples",
    status: "disponible",
    amenities: ["Climatisation", "Vue piscine", "Wifi", "Petit-déjeuner"],
  },
  {
    id: "room-6",
    name: "Chambre Triple Confort",
    slug: "triple-confort",
    image: "/images/room-familiale.png",
    images: ["/images/room-familiale.png", "/images/room-atlas.png", "/images/gallery-4.png", "/images/gallery-5.png"],
    shortDescription: "1 canapé-lit et 1 grand lit double pour 3 personnes, confort et espace garantis.",
    description:
      "Une chambre spacieuse et chaleureuse avec un canapé-lit et un grand lit double, pensée pour les groupes de 3. Touches de zellige, tapis berbère et volets en bois donnant sur la vallée.",
    pricePerNight: 140,
    capacity: 3,
    size: 32,
    bed: "1 canapé-lit + 1 lit double",
    status: "disponible",
    amenities: ["Climatisation", "Vue jardin", "Wifi", "Petit-déjeuner", "Lit bébé sur demande"],
  },
]

export const clients: Client[] = [
  {
    id: "cli-1",
    name: "Camille Laurent",
    email: "camille.laurent@email.fr",
    phone: "+33 6 12 45 78 90",
    country: "France",
    stays: 3,
    totalSpent: 1840,
    since: "2023-04-11",
  },
  {
    id: "cli-2",
    name: "James Whitfield",
    email: "j.whitfield@email.com",
    phone: "+44 7700 900123",
    country: "Royaume-Uni",
    stays: 1,
    totalSpent: 630,
    since: "2024-09-02",
  },
  {
    id: "cli-3",
    name: "Sofia Bianchi",
    email: "sofia.bianchi@email.it",
    phone: "+39 320 555 0198",
    country: "Italie",
    stays: 2,
    totalSpent: 1120,
    since: "2023-11-20",
  },
  {
    id: "cli-4",
    name: "Karim El Fassi",
    email: "karim.elfassi@email.ma",
    phone: "+212 661 234 567",
    country: "Maroc",
    stays: 4,
    totalSpent: 980,
    since: "2022-06-15",
  },
  {
    id: "cli-5",
    name: "Anna Müller",
    email: "anna.mueller@email.de",
    phone: "+49 151 23456789",
    country: "Allemagne",
    stays: 1,
    totalSpent: 420,
    since: "2025-01-08",
  },
  {
    id: "cli-6",
    name: "Emily Carter",
    email: "emily.carter@email.com",
    phone: "+1 415 555 0142",
    country: "États-Unis",
    stays: 2,
    totalSpent: 1560,
    since: "2024-03-27",
  },
]

export const reservations: Reservation[] = [
  {
    id: "res-1",
    reference: "TIM-2026-0148",
    clientId: "cli-1",
    clientName: "Camille Laurent",
    roomId: "room-3",
    roomName: "Suite Atlas",
    checkIn: "2026-08-12",
    checkOut: "2026-08-16",
    guests: 2,
    nights: 4,
    total: 840,
    status: "confirmee",
    createdAt: "2026-07-18",
  },
  {
    id: "res-2",
    reference: "TIM-2026-0149",
    clientId: "cli-2",
    clientName: "James Whitfield",
    roomId: "room-2",
    roomName: "Chambre Vue Jardin",
    checkIn: "2026-08-05",
    checkOut: "2026-08-08",
    guests: 2,
    nights: 3,
    total: 285,
    status: "en_attente",
    createdAt: "2026-07-25",
  },
  {
    id: "res-3",
    reference: "TIM-2026-0150",
    clientId: "cli-3",
    clientName: "Sofia Bianchi",
    roomId: "room-1",
    roomName: "Chambre Vue Piscine",
    checkIn: "2026-08-20",
    checkOut: "2026-08-25",
    guests: 2,
    nights: 5,
    total: 600,
    status: "confirmee",
    createdAt: "2026-07-10",
  },
  {
    id: "res-4",
    reference: "TIM-2026-0151",
    clientId: "cli-4",
    clientName: "Karim El Fassi",
    roomId: "room-4",
    roomName: "Chambre Familiale",
    checkIn: "2026-08-01",
    checkOut: "2026-08-04",
    guests: 4,
    nights: 3,
    total: 450,
    status: "confirmee",
    createdAt: "2026-06-30",
  },
  {
    id: "res-5",
    reference: "TIM-2026-0152",
    clientId: "cli-5",
    clientName: "Anna Müller",
    roomId: "room-2",
    roomName: "Chambre Vue Jardin",
    checkIn: "2026-09-10",
    checkOut: "2026-09-14",
    guests: 1,
    nights: 4,
    total: 380,
    status: "en_attente",
    createdAt: "2026-07-28",
  },
  {
    id: "res-6",
    reference: "TIM-2026-0145",
    clientId: "cli-6",
    clientName: "Emily Carter",
    roomId: "room-3",
    roomName: "Suite Atlas",
    checkIn: "2026-07-15",
    checkOut: "2026-07-20",
    guests: 2,
    nights: 5,
    total: 1050,
    status: "confirmee",
    createdAt: "2026-06-12",
  },
  {
    id: "res-7",
    reference: "TIM-2026-0140",
    clientId: "cli-2",
    clientName: "James Whitfield",
    roomId: "room-1",
    roomName: "Chambre Vue Piscine",
    checkIn: "2026-06-22",
    checkOut: "2026-06-26",
    guests: 2,
    nights: 4,
    total: 480,
    status: "annulee",
    createdAt: "2026-05-30",
  },
  {
    id: "res-8",
    reference: "TIM-2026-0153",
    clientId: "cli-1",
    clientName: "Camille Laurent",
    roomId: "room-4",
    roomName: "Chambre Familiale",
    checkIn: "2026-08-28",
    checkOut: "2026-09-01",
    guests: 3,
    nights: 4,
    total: 600,
    status: "confirmee",
    createdAt: "2026-07-29",
  },
]

export const messages: Message[] = [
  {
    id: "msg-1",
    name: "Lucie Fontaine",
    email: "lucie.fontaine@email.fr",
    subject: "Disponibilité fin août",
    content:
      "Bonjour, nous serions 2 adultes et 1 enfant et cherchons une chambre du 26 au 30 août. La Suite Atlas est-elle libre ? Proposez-vous un transfert depuis l'aéroport de Marrakech ? Merci d'avance.",
    date: "2026-07-30",
    read: false,
  },
  {
    id: "msg-2",
    name: "Thomas Berger",
    email: "thomas.berger@email.de",
    subject: "Excursion cascades",
    content:
      "Bonjour, est-il possible d'organiser une randonnée guidée vers les cascades de Setti Fadma pendant notre séjour ? Nous arrivons le 12 août.",
    date: "2026-07-29",
    read: false,
  },
  {
    id: "msg-3",
    name: "Nadia Cherkaoui",
    email: "nadia.cherkaoui@email.ma",
    subject: "Événement privé",
    content:
      "Bonjour, je souhaiterais privatiser le riad pour un anniversaire de 15 personnes en septembre. Pouvez-vous m'indiquer vos conditions ?",
    date: "2026-07-27",
    read: true,
  },
  {
    id: "msg-4",
    name: "Robert Klein",
    email: "robert.klein@email.com",
    subject: "Régime alimentaire",
    content:
      "Bonjour, ma femme est végétarienne. La cuisine maison peut-elle s'adapter ? Nous avons hâte de découvrir votre riad !",
    date: "2026-07-24",
    read: true,
  },
]

export const testimonials: Testimonial[] = [
  {
    id: "test-1",
    name: "Camille L.",
    country: "France",
    rating: 10,
    date: "Juillet 2026",
    text: "Un véritable havre de paix. L'accueil de l'équipe est d'une chaleur rare, la piscine face aux montagnes est un rêve. Nous reviendrons sans hésiter.",
  },
  {
    id: "test-2",
    name: "Emily C.",
    country: "États-Unis",
    rating: 9,
    date: "Juillet 2026",
    text: "The Suite Atlas was breathtaking, waking up to the mountains every morning. Homemade tagines were the best we had in Morocco. Highly recommend.",
  },
  {
    id: "test-3",
    name: "Sofia B.",
    country: "Italie",
    rating: 9,
    date: "Juin 2026",
    text: "Posizione perfetta per esplorare la valle dell'Ourika. Personale gentilissimo e colazione deliziosa sulla terrazza. Un'esperienza autentica.",
  },
  {
    id: "test-4",
    name: "Karim E.",
    country: "Maroc",
    rating: 10,
    date: "Juin 2026",
    text: "Le calme absolu à seulement 40 minutes de Marrakech. Les jardins sont magnifiques et la cuisine maison est un délice. Un vrai retour aux sources.",
  },
]

export const amenities = [
  { icon: "Waves", label: "Piscine extérieure" },
  { icon: "Baby", label: "Piscine enfants" },
  { icon: "Trees", label: "Jardin luxuriant" },
  { icon: "Sun", label: "Terrasse panoramique" },
  { icon: "Flame", label: "Salon avec cheminée" },
  { icon: "Wifi", label: "Wifi gratuit" },
  { icon: "Car", label: "Parking sécurisé" },
  { icon: "UtensilsCrossed", label: "Cuisine maison" },
  { icon: "Snowflake", label: "Climatisation" },
]

export const activities = [
  {
    id: "act-1",
    title: "Randonnées dans l'Atlas",
    image: "/images/activity-randonnee.png",
    description:
      "Partez à la découverte des sentiers du Haut Atlas avec nos guides locaux, à travers villages berbères et panoramas à couper le souffle.",
  },
  {
    id: "act-2",
    title: "Cascades de Setti Fadma",
    image: "/images/activity-cascades.png",
    description:
      "À quelques minutes du riad, les célèbres sept cascades de Setti Fadma vous offrent une baignade rafraîchissante au cœur de la nature.",
  },
  {
    id: "act-3",
    title: "Excursions vallée de l'Ourika",
    image: "/images/activity-vallee.png",
    description:
      "Explorez les villages, souks et jardins de la vallée de l'Ourika, longez la rivière et découvrez l'artisanat et les traditions locales.",
  },
]

export const galleryImages = [
  { src: "/images/gallery-1.png", alt: "Piscine du riad au crépuscule", span: "row-span-2" },
  { src: "/images/gallery-2.png", alt: "Petit-déjeuner sur la terrasse", span: "" },
  { src: "/images/gallery-3.png", alt: "Détail de zellige et porte en bois sculpté", span: "" },
  { src: "/images/gallery-4.png", alt: "Salon avec cheminée", span: "row-span-2" },
  { src: "/images/gallery-5.png", alt: "Tagine et cuisine marocaine maison", span: "" },
  { src: "/images/gallery-6.png", alt: "Jardin luxuriant du riad", span: "" },
  { src: "/images/gallery-7.png", alt: "Façade du riad au crépuscule", span: "" },
  { src: "/images/gallery-8.png", alt: "Piscine pour enfants", span: "" },
]

export const GLOBAL_RATING = 9.1
export const REVIEW_COUNT = 187

export const statusLabels: Record<ReservationStatus, string> = {
  confirmee: "Confirmée",
  en_attente: "En attente",
  annulee: "Annulée",
}

export const roomStatusLabels: Record<RoomStatus, string> = {
  disponible: "Disponible",
  occupee: "Occupée",
  maintenance: "Maintenance",
}

export function formatEUR(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}
