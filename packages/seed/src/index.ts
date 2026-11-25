import type { Amenity, Destination, Hotel } from "@wayfin/types";

/** Placeholder imagery (picsum, deterministic seeds). Replace with licensed hotel photos. */
const img = (seed: string, w = 1200, h = 800) => `https://picsum.photos/seed/wayfin-${seed}/${w}/${h}`;

export const destinations: Destination[] = [
  { id: "ist", city: "Istanbul", country: "Turkey", countryCode: "TR", imageUrl: img("ist", 900, 1200), trendingRank: 1 },
  { id: "dxb", city: "Dubai", country: "United Arab Emirates", countryCode: "AE", imageUrl: img("dxb", 900, 1200), trendingRank: 2 },
  { id: "lon", city: "London", country: "United Kingdom", countryCode: "GB", imageUrl: img("lon", 900, 1200), trendingRank: 3 },
  { id: "par", city: "Paris", country: "France", countryCode: "FR", imageUrl: img("par", 900, 1200), trendingRank: 4 },
  { id: "ruh", city: "Riyadh", country: "Saudi Arabia", countryCode: "SA", imageUrl: img("ruh", 900, 1200), trendingRank: 5 },
  { id: "bcn", city: "Barcelona", country: "Spain", countryCode: "ES", imageUrl: img("bcn", 900, 1200), trendingRank: 6 },
];

type Seed = { name: string; stars: number; street: string; base: number; disc: number; refundable: boolean };

const HOTELS: Record<string, Seed[]> = {
  ist: [
    { name: "Bosphorus Lantern Hotel", stars: 5, street: "Kennedy Cd. 12, Fatih", base: 12_400, disc: 18, refundable: false },
    { name: "Galata Courtyard Suites", stars: 4, street: "Serdar-ı Ekrem Sk. 8, Beyoğlu", base: 8_900, disc: 12, refundable: true },
    { name: "Sultanahmet Stone House", stars: 3, street: "Akbıyık Cd. 31, Fatih", base: 5_200, disc: 9, refundable: false },
    { name: "Nişantaşı Garden Residence", stars: 5, street: "Abdi İpekçi Cd. 40, Şişli", base: 18_700, disc: 22, refundable: true },
  ],
  dxb: [
    { name: "Creekside Pearl Hotel", stars: 4, street: "Al Seef St, Bur Dubai", base: 11_200, disc: 15, refundable: true },
    { name: "Marina Horizon Tower", stars: 5, street: "Al Marsa St, Dubai Marina", base: 24_500, disc: 26, refundable: false },
    { name: "Desert Rose Downtown", stars: 5, street: "Mohammed Bin Rashid Blvd", base: 31_800, disc: 19, refundable: true },
    { name: "Al Karama City Stay", stars: 3, street: "Kuwait Rd, Al Karama", base: 6_400, disc: 8, refundable: false },
  ],
  lon: [
    { name: "Kensington Row Apartments", stars: 5, street: "Cromwell Rd, Kensington", base: 41_000, disc: 44, refundable: false },
    { name: "The Strand Clocktower", stars: 5, street: "Strand, Covent Garden", base: 52_300, disc: 10, refundable: false },
    { name: "Southbank Wharf Hotel", stars: 4, street: "Upper Ground, Southwark", base: 23_900, disc: 18, refundable: true },
    { name: "Camden Lock Rooms", stars: 3, street: "Chalk Farm Rd, Camden", base: 13_100, disc: 7, refundable: true },
  ],
  par: [
    { name: "Hôtel Rive Lumière", stars: 5, street: "Quai Voltaire, 7e", base: 38_600, disc: 16, refundable: true },
    { name: "Montmartre Atelier", stars: 3, street: "Rue Lepic, 18e", base: 12_800, disc: 11, refundable: false },
    { name: "Le Marais Petite Maison", stars: 4, street: "Rue de Turenne, 3e", base: 21_400, disc: 14, refundable: true },
  ],
  ruh: [
    { name: "Olaya Skyline Hotel", stars: 5, street: "Olaya St, Al Olaya", base: 19_500, disc: 21, refundable: true },
    { name: "Diriyah Mud Brick Retreat", stars: 4, street: "At-Turaif, Diriyah", base: 16_300, disc: 13, refundable: false },
    { name: "King Fahd Road Business Inn", stars: 3, street: "King Fahd Rd, Al Malaz", base: 7_900, disc: 9, refundable: true },
  ],
  bcn: [
    { name: "Barceloneta Sun Terrace", stars: 4, street: "Passeig de Joan de Borbó", base: 17_200, disc: 15, refundable: true },
    { name: "Gràcia Tiles House", stars: 3, street: "Carrer de Verdi, Gràcia", base: 9_600, disc: 10, refundable: false },
    { name: "Eixample Modernista Hotel", stars: 5, street: "Passeig de Gràcia", base: 33_400, disc: 20, refundable: true },
  ],
};

const AMENITY_SETS: Amenity[][] = [
  ["spa", "internet", "shower", "bath", "tea-coffee", "safe", "tv", "minibar"],
  ["internet", "shower", "tea-coffee", "safe", "tv", "breakfast"],
  ["internet", "shower", "tv", "parking"],
  ["spa", "pool", "gym", "internet", "bath", "minibar", "breakfast", "safe"],
];

const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const hotels: Hotel[] = Object.entries(HOTELS).flatMap(([destinationId, list]) =>
  list.map((s, i): Hotel => {
    const id = slug(s.name);
    const member = (n: number) => Math.round((n * (100 - s.disc)) / 100);
    const dest = destinations.find((d) => d.id === destinationId)!;
    return {
      id,
      destinationId,
      name: s.name,
      stars: s.stars,
      address: `${s.street}, ${dest.city}`,
      about: `${s.name} sits in one of ${dest.city}'s most walkable areas, a short ride from the main sights. ` +
        `Rooms are quiet and well kept, with fast Wi-Fi and a 24-hour front desk that can help with transfers.`,
      images: [0, 1, 2, 3].map((k) => img(`${id}-${k}`)),
      amenities: AMENITY_SETS[i % AMENITY_SETS.length]!,
      rooms: [
        { id: `${id}-std`, name: "Standard Double or Twin Room", refundable: s.refundable, publicNightly: s.base, memberNightly: member(s.base), maxGuests: 2 },
        { id: `${id}-fam`, name: "Family Room", refundable: true, publicNightly: Math.round(s.base * 1.7), memberNightly: member(Math.round(s.base * 1.7)), maxGuests: 4 },
      ],
    };
  }),
);

/** Places for the "Where" autocomplete: cities, plus each hotel as a hotel-type suggestion. */
export type Place = { id: string; kind: "city" | "hotel"; label: string; sublabel: string; countryCode: string; destinationId: string };

export const places: Place[] = [
  ...destinations.map((d): Place => ({ id: d.id, kind: "city", label: d.city, sublabel: d.country, countryCode: d.countryCode, destinationId: d.id })),
  ...hotels.map((h): Place => {
    const d = destinations.find((x) => x.id === h.destinationId)!;
    return { id: h.id, kind: "hotel", label: h.name, sublabel: `${d.city}, ${d.country}`, countryCode: d.countryCode, destinationId: d.id };
  }),
];

export const reviews = [
  { name: "Karim G.", stars: 5, text: "Booked three city breaks through the app. Prices were lower than the big sites every time." },
  { name: "Hala A.", stars: 5, text: "Found a quiet gem in Bodrum, and support sorted everything over a couple of WhatsApp messages." },
  { name: "Yasmine E.", stars: 5, text: "Exactly the room I asked for. Smooth, quick, and I saved enough to pay for the membership." },
];
export * from "./content";
export * from "./cms";
