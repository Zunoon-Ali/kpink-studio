export interface StoryEntry {
  slug: string;
  title: string;
  readTime: string;
  excerpt: string;
  image: string;
}

export const STORIES: StoryEntry[] = [
  {
    slug: "how-a-pipe-cleaner-bouquet-is-made",
    title: "How a pipe-cleaner bouquet is made",
    readTime: "3 min read",
    excerpt:
      "From a single chenille stem to a full-bloom tulip—see how every petal is shaped by hand in our Karachi studio.",
    image: "/images/story-01.jpg",
  },
  {
    slug: "five-gifts-that-say-more-than-words",
    title: "5 gifts that say more than words",
    readTime: "4 min read",
    excerpt:
      "Thoughtful, lasting keepsakes for birthdays, graduations, and quiet thank-yous that stay on their shelf for years.",
    image: "/images/story-02.jpg",
  },
  {
    slug: "choosing-flowers-that-never-wilt",
    title: "Choosing flowers that never wilt",
    readTime: "3 min read",
    excerpt:
      "Why handmade chenille and crochet blooms are becoming Karachi's favorite alternative to fresh-cut stems.",
    image: "/images/story-03.jpg",
  },
];

export const TESTIMONIALS = [
  {
    name: "Areeba",
    city: "Karachi",
    quote:
      "Ordered the Blush Tulip Bouquet for my sister's birthday—she literally cried happy tears. The wrapping felt so personal!",
  },
  {
    name: "Hania",
    city: "Lahore",
    quote:
      "The crochet rose keychain is even cuter in person. Love that every parcel comes with a handwritten note.",
  },
  {
    name: "Zainab",
    city: "Islamabad",
    quote:
      "Finally flowers that don't wilt in two days! Still sitting on my study desk looking brand new.",
  },
  {
    name: "Maham",
    city: "Karachi",
    quote:
      "Asked for a custom maroon & gold keepsake box for our anniversary and KPink nailed every single detail.",
  },
];
