import type { Localized } from "@wayfin/types";

export const destinationText: Record<string, { city: Localized; country: Localized; blurb: Localized }> = {
  ist: {
    city: { ar: "إسطنبول", en: "Istanbul" }, country: { ar: "تركيا", en: "Turkey" },
    blurb: { ar: "مدينة على قارتين، أسواق وقهوة تركي ومناظر على البوسفور.", en: "A city on two continents: bazaars, Turkish coffee and Bosphorus views." },
  },
  dxb: {
    city: { ar: "دبي", en: "Dubai" }, country: { ar: "الإمارات", en: "United Arab Emirates" },
    blurb: { ar: "شواطئ ومولات وأبراج، وكله على بعد ساعات من القاهرة.", en: "Beaches, malls and towers, a few hours from Cairo." },
  },
  lon: {
    city: { ar: "لندن", en: "London" }, country: { ar: "المملكة المتحدة", en: "United Kingdom" },
    blurb: { ar: "متاحف ببلاش، حدائق كبيرة، ومسرح كل ليلة.", en: "Free museums, big parks and theatre every night." },
  },
  par: {
    city: { ar: "باريس", en: "Paris" }, country: { ar: "فرنسا", en: "France" },
    blurb: { ar: "مشي على نهر السين، مخبوزات الصبح، ومتحف اللوفر.", en: "Walks on the Seine, morning pastries and the Louvre." },
  },
  ruh: {
    city: { ar: "الرياض", en: "Riyadh" }, country: { ar: "السعودية", en: "Saudi Arabia" },
    blurb: { ar: "الدرعية التاريخية ومواسم وفعاليات طول السنة.", en: "Historic Diriyah and events all year round." },
  },
  bcn: {
    city: { ar: "برشلونة", en: "Barcelona" }, country: { ar: "إسبانيا", en: "Spain" },
    blurb: { ar: "بحر وغاودي وتاباس لحد آخر الليل.", en: "Sea, Gaudí and tapas until late." },
  },
};

export const hotelAbout = (name: string, city: Localized): Localized => ({
  en: `${name} sits in one of ${city.en}'s most walkable areas, a short ride from the main sights. Rooms are quiet and well kept, with fast Wi-Fi and a 24-hour front desk that can help with transfers.`,
  ar: `${name} في واحدة من أكثر مناطق ${city.ar} اللي ينفع تتمشى فيها، وقريب من أهم المعالم. الغرف هادية ونضيفة، فيها واي فاي سريع، والاستقبال شغال 24 ساعة ويقدر يساعدك في المواصلات.`,
});
