import type { Lang } from "./i18n";

export type WordPair = {
  id: string;
  peasant: { en: string; id: string };
  sham: { en: string; id: string };
};

export type Category = {
  id: string;
  name: { en: string; id: string };
  pairs: WordPair[];
};

/**
 * Word bank. Add new pairs by appending to `pairs` or new categories to the array.
 * Each pair has a Peasant word and a related-but-different Sham word,
 * translated for both English and Bahasa Indonesia.
 */
export const wordBank: Category[] = [
  {
    id: "food",
    name: { en: "Food", id: "Makanan" },
    pairs: [
      { id: "food-01", peasant: { en: "Pizza", id: "Pizza" }, sham: { en: "Lasagna", id: "Lasagna" } },
      { id: "food-02", peasant: { en: "Sushi", id: "Sushi" }, sham: { en: "Sashimi", id: "Sashimi" } },
      { id: "food-03", peasant: { en: "Burger", id: "Burger" }, sham: { en: "Sandwich", id: "Roti Lapis" } },
      { id: "food-04", peasant: { en: "Fried Rice", id: "Nasi Goreng" }, sham: { en: "Fried Noodles", id: "Mi Goreng" } },
      { id: "food-05", peasant: { en: "Rendang", id: "Rendang" }, sham: { en: "Beef Stew", id: "Semur Daging" } },
      { id: "food-06", peasant: { en: "Ice Cream", id: "Es Krim" }, sham: { en: "Gelato", id: "Gelato" } },
      { id: "food-07", peasant: { en: "Coffee", id: "Kopi" }, sham: { en: "Tea", id: "Teh" } },
      { id: "food-08", peasant: { en: "Donut", id: "Donat" }, sham: { en: "Bagel", id: "Bagel" } },
      { id: "food-09", peasant: { en: "Satay", id: "Sate" }, sham: { en: "Kebab", id: "Kebab" } },
      { id: "food-10", peasant: { en: "Ramen", id: "Ramen" }, sham: { en: "Pho", id: "Pho" } },
    ],
  },
  {
    id: "animals",
    name: { en: "Animals", id: "Hewan" },
    pairs: [
      { id: "ani-01", peasant: { en: "Dog", id: "Anjing" }, sham: { en: "Wolf", id: "Serigala" } },
      { id: "ani-02", peasant: { en: "Cat", id: "Kucing" }, sham: { en: "Tiger", id: "Harimau" } },
      { id: "ani-03", peasant: { en: "Horse", id: "Kuda" }, sham: { en: "Donkey", id: "Keledai" } },
      { id: "ani-04", peasant: { en: "Eagle", id: "Elang" }, sham: { en: "Hawk", id: "Rajawali" } },
      { id: "ani-05", peasant: { en: "Shark", id: "Hiu" }, sham: { en: "Dolphin", id: "Lumba-lumba" } },
      { id: "ani-06", peasant: { en: "Elephant", id: "Gajah" }, sham: { en: "Rhino", id: "Badak" } },
      { id: "ani-07", peasant: { en: "Crocodile", id: "Buaya" }, sham: { en: "Alligator", id: "Aligator" } },
      { id: "ani-08", peasant: { en: "Butterfly", id: "Kupu-kupu" }, sham: { en: "Moth", id: "Ngengat" } },
      { id: "ani-09", peasant: { en: "Rabbit", id: "Kelinci" }, sham: { en: "Hare", id: "Terwelu" } },
      { id: "ani-10", peasant: { en: "Turtle", id: "Kura-kura" }, sham: { en: "Tortoise", id: "Kura-kura Darat" } },
    ],
  },
  {
    id: "places",
    name: { en: "Places", id: "Tempat" },
    pairs: [
      { id: "plc-01", peasant: { en: "Beach", id: "Pantai" }, sham: { en: "Lake", id: "Danau" } },
      { id: "plc-02", peasant: { en: "Mountain", id: "Gunung" }, sham: { en: "Volcano", id: "Gunung Berapi" } },
      { id: "plc-03", peasant: { en: "Jakarta", id: "Jakarta" }, sham: { en: "Surabaya", id: "Surabaya" } },
      { id: "plc-04", peasant: { en: "Bali", id: "Bali" }, sham: { en: "Lombok", id: "Lombok" } },
      { id: "plc-05", peasant: { en: "Library", id: "Perpustakaan" }, sham: { en: "Bookstore", id: "Toko Buku" } },
      { id: "plc-06", peasant: { en: "Hospital", id: "Rumah Sakit" }, sham: { en: "Clinic", id: "Klinik" } },
      { id: "plc-07", peasant: { en: "School", id: "Sekolah" }, sham: { en: "University", id: "Universitas" } },
      { id: "plc-08", peasant: { en: "Airport", id: "Bandara" }, sham: { en: "Train Station", id: "Stasiun Kereta" } },
      { id: "plc-09", peasant: { en: "Mall", id: "Mal" }, sham: { en: "Market", id: "Pasar" } },
      { id: "plc-10", peasant: { en: "Park", id: "Taman" }, sham: { en: "Forest", id: "Hutan" } },
    ],
  },
  {
    id: "objects",
    name: { en: "Objects", id: "Benda" },
    pairs: [
      { id: "obj-01", peasant: { en: "Phone", id: "Ponsel" }, sham: { en: "Tablet", id: "Tablet" } },
      { id: "obj-02", peasant: { en: "Guitar", id: "Gitar" }, sham: { en: "Ukulele", id: "Ukulele" } },
      { id: "obj-03", peasant: { en: "Piano", id: "Piano" }, sham: { en: "Keyboard", id: "Keyboard" } },
      { id: "obj-04", peasant: { en: "Car", id: "Mobil" }, sham: { en: "Motorcycle", id: "Sepeda Motor" } },
      { id: "obj-05", peasant: { en: "Umbrella", id: "Payung" }, sham: { en: "Raincoat", id: "Jas Hujan" } },
      { id: "obj-06", peasant: { en: "Sunglasses", id: "Kacamata Hitam" }, sham: { en: "Glasses", id: "Kacamata" } },
      { id: "obj-07", peasant: { en: "Wallet", id: "Dompet" }, sham: { en: "Purse", id: "Tas Kecil" } },
      { id: "obj-08", peasant: { en: "Backpack", id: "Ransel" }, sham: { en: "Suitcase", id: "Koper" } },
      { id: "obj-09", peasant: { en: "Clock", id: "Jam Dinding" }, sham: { en: "Watch", id: "Jam Tangan" } },
      { id: "obj-10", peasant: { en: "Refrigerator", id: "Kulkas" }, sham: { en: "Freezer", id: "Freezer" } },
    ],
  },
  {
    id: "movies",
    name: { en: "Movies", id: "Film" },
    pairs: [
      { id: "mov-01", peasant: { en: "Titanic", id: "Titanic" }, sham: { en: "The Notebook", id: "The Notebook" } },
      { id: "mov-02", peasant: { en: "Avengers", id: "Avengers" }, sham: { en: "Justice League", id: "Justice League" } },
      { id: "mov-03", peasant: { en: "Harry Potter", id: "Harry Potter" }, sham: { en: "Fantastic Beasts", id: "Fantastic Beasts" } },
      { id: "mov-04", peasant: { en: "Star Wars", id: "Star Wars" }, sham: { en: "Star Trek", id: "Star Trek" } },
      { id: "mov-05", peasant: { en: "Frozen", id: "Frozen" }, sham: { en: "Tangled", id: "Tangled" } },
      { id: "mov-06", peasant: { en: "Inception", id: "Inception" }, sham: { en: "Interstellar", id: "Interstellar" } },
      { id: "mov-07", peasant: { en: "The Lion King", id: "The Lion King" }, sham: { en: "Jungle Book", id: "Jungle Book" } },
      { id: "mov-08", peasant: { en: "Jurassic Park", id: "Jurassic Park" }, sham: { en: "King Kong", id: "King Kong" } },
      { id: "mov-09", peasant: { en: "Toy Story", id: "Toy Story" }, sham: { en: "Finding Nemo", id: "Finding Nemo" } },
      { id: "mov-10", peasant: { en: "The Matrix", id: "The Matrix" }, sham: { en: "Inception", id: "Inception" } },
    ],
  },
  {
    id: "indonesia",
    name: { en: "Indonesian", id: "Bahasa Indonesia" },
    pairs: [
      { id: "id-01", peasant: { en: "Book", id: "Buku" }, sham: { en: "Evidence", id: "Bukti" } },
      { id: "id-02", peasant: { en: "Key", id: "Kunci" }, sham: { en: "Cat", id: "Kucing" } },
      { id: "id-03", peasant: { en: "Toast", id: "Roti" }, sham: { en: "Rocket", id: "Roket" } },
      { id: "id-04", peasant: { en: "Ship", id: "Kapal" }, sham: { en: "Cable", id: "Kabel" } },
      { id: "id-05", peasant: { en: "Rice", id: "Beras" }, sham: { en: "Big", id: "Besar" } },
      { id: "id-06", peasant: { en: "Tofu", id: "Tahu" }, sham: { en: "Hold", id: "Tahan" } },
      { id: "id-07", peasant: { en: "Board", id: "Papan" }, sham: { en: "Hot", id: "Panas" } },
      { id: "id-08", peasant: { en: "Market", id: "Pasar" }, sham: { en: "Market price", id: "Pasaran" } },
      { id: "id-09", peasant: { en: "Mail", id: "Surat" }, sham: { en: "Letter", id: "Serat" } },
      { id: "id-10", peasant: { en: "Paper", id: "Kertas" }, sham: { en: "Train", id: "Kereta" } },
    ],
  },
];

export function pickRandomPair(excludeId?: string): WordPair {
  const allPairs = wordBank.flatMap((c) => c.pairs);
  const pool = excludeId ? allPairs.filter((p) => p.id !== excludeId) : allPairs;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function wordFor(pair: WordPair, side: "peasant" | "sham", lang: Lang): string {
  return pair[side][lang];
}
