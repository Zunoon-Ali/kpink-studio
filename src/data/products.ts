export interface LocalProduct {
  id: string;
  slug: string;
  title: string;
  category: "Bouquets" | "Single Stems" | "Crochet Corner" | "Keepsakes" | "Custom Gifts";
  occasions: string[];
  price: number;
  badge?: "New" | "Bestseller" | "Made to order";
  shortNote: string;
  description: string;
  image: string;
  hoverImage: string;
  colors: string[];
  sizes: string[];
  personalizable?: boolean;
}

export const PRODUCTS: LocalProduct[] = [
  {
    id: "kp-1",
    slug: "blush-tulip-pipe-bouquet",
    title: "Blush Tulip Pipe-Cleaner Bouquet",
    category: "Bouquets",
    occasions: ["For her", "Birthday", "Anniversary", "Just because"],
    price: 2450,
    badge: "Bestseller",
    shortNote: "Soft chenille tulips that never wilt.",
    description:
      "Seven hand-twisted blush and cream pipe-cleaner tulips wrapped in Korean-style matte paper with a satin maroon ribbon.",
    image: "/images/bouquet-01.png",
    hoverImage: "/images/bouquet-02.png",
    colors: ["Blush & Cream", "Rose & Gold", "Maroon & Blush"],
    sizes: ["Petite (5 stems)", "Classic (7 stems)", "Grand (12 stems)"],
    personalizable: true,
  },
  {
    id: "kp-2",
    slug: "sunshine-daisy-stem",
    title: "Everlasting Daisy Single Stem",
    category: "Single Stems",
    occasions: ["Thank you", "Just because", "Graduation"],
    price: 650,
    badge: "New",
    shortNote: "A pocket-sized bloom for their desk.",
    description:
      "A cheerful handmade chenille daisy with bendable leaves and a mini Kraft wrap, ready to brighten any study table.",
    image: "/images/bouquet-03.png",
    hoverImage: "/images/bouquet-01.png",
    colors: ["Buttercream", "Blush Pink", "Lavender"],
    sizes: ["Single Stem"],
  },
  {
    id: "kp-3",
    slug: "crochet-rose-keychain",
    title: "Crochet Rose Bag Charm",
    category: "Crochet Corner",
    occasions: ["For her", "Birthday", "Thank you", "Just because"],
    price: 850,
    badge: "Bestseller",
    shortNote: "Hand-crocheted cotton yarn with gold clasp.",
    description:
      "Delicate cotton-yarn rosebud charm with a gold-tone keyring. Clip it onto totes, keys, or pouches.",
    image: "/images/crochet-01.png",
    hoverImage: "/images/crochet-02.png",
    colors: ["Dusty Rose", "Maroon", "Cream"],
    sizes: ["Standard"],
  },
  {
    id: "kp-4",
    slug: "maroon-velvet-keepsake-box",
    title: "Maroon Keepsake Gift Box",
    category: "Keepsakes",
    occasions: ["Anniversary", "Birthday", "For him", "Eid & festive"],
    price: 3400,
    badge: "Made to order",
    shortNote: "Mini bouquet, polaroid slot & handwritten card.",
    description:
      "Our signature burgundy keepsake box lined with tissue, a petite pipe-cleaner bloom, and space for your personal photos.",
    image: "/images/keepsake-01.png",
    hoverImage: "/images/keepsake-02.png",
    colors: ["Burgundy & Gold", "Blush & Cream"],
    sizes: ["Standard Box", "Deluxe Box"],
    personalizable: true,
  },
  {
    id: "kp-5",
    slug: "crochet-sunflower-pot",
    title: "Crochet Desk Sunflower Pot",
    category: "Crochet Corner",
    occasions: ["Graduation", "Thank you", "For him", "Just because"],
    price: 1650,
    badge: "New",
    shortNote: "Zero-watering sunshine for cozy corners.",
    description:
      "Hand-crocheted sunflower nestled in a tiny terracotta-toned crochet pot. A warm, lasting desk companion.",
    image: "/images/crochet-02.png",
    hoverImage: "/images/crochet-01.png",
    colors: ["Goldenrod", "Blush Sunflower"],
    sizes: ["Mini (12cm)"],
  },
  {
    id: "kp-6",
    slug: "lily-pastel-bouquet",
    title: "Pastel Lily & Baby's Breath Bouquet",
    category: "Bouquets",
    occasions: ["For her", "Anniversary", "Eid & festive"],
    price: 2950,
    badge: "Made to order",
    shortNote: "Sculpted petals with delicate gold accents.",
    description:
      "Three sculpted pipe-cleaner lilies paired with fluffy baby's breath stems and wrapped in layered blush parchment.",
    image: "/images/bouquet-04.png",
    hoverImage: "/images/bouquet-05.png",
    colors: ["Soft Pink", "Ivory & Gold"],
    sizes: ["Classic", "Grand"],
    personalizable: true,
  },
  {
    id: "kp-7",
    slug: "custom-initial-flower-frame",
    title: "Custom Initial Floral Frame",
    category: "Custom Gifts",
    occasions: ["Birthday", "Anniversary", "Graduation", "Eid & festive"],
    price: 2800,
    badge: "Made to order",
    shortNote: "Their initial surrounded by tiny blooms.",
    description:
      "A 6x8 shadow-box frame featuring their initial crafted from mini pipe-cleaner flowers and gold leaf details.",
    image: "/images/keepsake-02.png",
    hoverImage: "/images/keepsake-01.png",
    colors: ["Cream & Rose", "Maroon & Gold"],
    sizes: ["6x8 inch"],
    personalizable: true,
  },
  {
    id: "kp-8",
    slug: "graduation-cap-bouquet",
    title: "Graduation Bear & Bloom Bouquet",
    category: "Custom Gifts",
    occasions: ["Graduation", "For him", "For her"],
    price: 3200,
    badge: "New",
    shortNote: "Celebrate their milestone with a keepsake.",
    description:
      "A mini crochet graduation bear tucked inside a bouquet of maroon and cream chenille roses.",
    image: "/images/bouquet-05.png",
    hoverImage: "/images/bouquet-06.png",
    colors: ["Maroon & Gold", "Black & Blush"],
    sizes: ["Standard"],
    personalizable: true,
  },
];
