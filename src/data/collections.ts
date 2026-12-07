export interface LocalCollection {
  num: string;
  slug: string;
  title: string;
  subtitle: string;
  image: string;
}

export const COLLECTIONS: LocalCollection[] = [
  {
    num: "^01",
    slug: "bouquets",
    title: "Bouquets",
    subtitle: "Hand-twisted pipe-cleaner blooms wrapped to stay.",
    image: "/images/bouquet-01.png",
  },
  {
    num: "^02",
    slug: "single-stems",
    title: "Single Stems",
    subtitle: "Sweet desk blooms and little everyday surprises.",
    image: "/images/bouquet-03.png",
  },
  {
    num: "^03",
    slug: "crochet-corner",
    title: "Crochet Corner",
    subtitle: "Soft yarn charms, roses, and cozy desk pots.",
    image: "/images/crochet-01.png",
  },
  {
    num: "^04",
    slug: "keepsakes",
    title: "Keepsakes",
    subtitle: "Memory boxes built around someone special.",
    image: "/images/keepsake-01.png",
  },
  {
    num: "^05",
    slug: "custom-gifts",
    title: "Custom Gifts",
    subtitle: "Personalized frames, initials, and milestone sets.",
    image: "/images/keepsake-02.png",
  },
];
