import {
  AgeBand, CurrencyCode, HotelStyle, Plan, TravelFrequency,
  type ContentPage, type DestinationView, type HotelContent, type Locale, type OnboardingContent, type PageSlug,
  type PlanView, type Promo, type TravelPackage, type TravelPackageRecord,
} from "@wayfin/types";
import { PLANS } from "@wayfin/core";
import {
  COUNTRY_CODES, destinationText, destinations, hotelAbout, pageSeeds, personaLabels, planPerks, promoSeed, quizLabels, reviewSeeds,
} from "@wayfin/seed";
import { DATABASE, type Database } from "../database/database";

export abstract class ContentRepository {
  abstract getDestinations(locale: Locale): Promise<DestinationView[]>;
  abstract getDestination(id: string, locale: Locale): Promise<{ destination: DestinationView; hotels: HotelContent[] } | null>;
  abstract getPackages(locale: Locale, now?: Date): Promise<TravelPackage[]>;
  abstract getPackage(id: string, locale: Locale): Promise<TravelPackage | null>;
  abstract getPlans(locale: Locale): Promise<PlanView[]>;
  abstract getOnboarding(locale: Locale): Promise<OnboardingContent>;
  abstract getPage(slug: PageSlug, locale: Locale): Promise<ContentPage | null>;
  abstract getActivePromo(locale: Locale, now?: Date): Promise<Promo | null>;
}

const day = (d: Date) => d.toISOString().slice(0, 10);

export const createContentStore = (db: Database): ContentRepository => {
  const hotels = () => [...db.hotels.values()];
  const packages = () => [...db.packages.values()];
  const destinationView = (id: string, locale: Locale): DestinationView | null => {
    const d = destinations.find((x) => x.id === id);
    const text = destinationText[id];
    if (!d || !text) return null;
    return {
      id, city: text.city[locale], country: text.country[locale], countryCode: d.countryCode, imageUrl: d.imageUrl,
      blurb: text.blurb[locale], trendingRank: d.trendingRank, hotelCount: hotels().filter((h) => h.destinationId === id).length,
    };
  };

  const packageView = (p: TravelPackageRecord, locale: Locale): TravelPackage => ({
    id: p.id, destinationId: p.destinationId, hotelId: p.hotelId, title: p.title[locale], summary: p.summary[locale],
    nights: p.nights, extras: p.extras, priceTotal: p.priceTotal, publicTotal: p.publicTotal, currency: p.currency,
    imageUrl: p.image, validFrom: p.validFrom, validTo: p.validTo,
  });

  return {
    async getDestinations(locale) {
      return [...destinations]
        .sort((a, b) => a.trendingRank - b.trendingRank)
        .flatMap((d) => destinationView(d.id, locale) ?? []);
    },
    async getDestination(id, locale) {
      const destination = destinationView(id, locale);
      const city = destinationText[id]?.city;
      if (!destination || !city) return null;
      const list = hotels()
        .filter((h) => h.destinationId === id)
        .map(({ rooms: _rooms, ...h }) => ({ ...h, about: hotelAbout(h.name, city)[locale] }));
      return { destination, hotels: list };
    },
    async getPackages(locale, now = new Date()) {
      const today = day(now);
      return packages().filter((p) => p.validFrom <= today && today <= p.validTo).map((p) => packageView(p, locale));
    },
    async getPackage(id, locale) {
      const p = db.packages.get(id);
      return p ? packageView(p, locale) : null;
    },
    async getPlans(locale) {
      return [Plan.enum.annual, Plan.enum.monthly].map((id) => ({
        id, priceCents: PLANS[id].priceCents, perks: planPerks[id].map((t) => t[locale]),
      }));
    },
    async getOnboarding(locale) {
      return {
        currencies: CurrencyCode.options.map((value) => ({ value, label: quizLabels.currencies[value][locale] })),
        savingsByStay: quizLabels.savingsByStay.map((s) => ({ label: s.label[locale], amountCents: s.amountCents })),
        frequencies: TravelFrequency.options.map((value) => ({ value, label: quizLabels.frequencies[value][locale] })),
        ages: AgeBand.options.map((value) => ({ value, label: quizLabels.ages[value][locale] })),
        styles: HotelStyle.options.map((value) => ({ value, label: quizLabels.styles[value][locale] })),
        reviews: reviewSeeds.map((r) => ({ name: r.name[locale], stars: r.stars, text: r.text[locale] })),
        nationalities: COUNTRY_CODES
          .map((value) => ({ value, label: new Intl.DisplayNames([locale], { type: "region" }).of(value) ?? value }))
          .sort((a, b) => a.label.localeCompare(b.label, locale)),
        personas: { explorer: personaLabels.explorer[locale], regular: personaLabels.regular[locale], occasional: personaLabels.occasional[locale] },
      };
    },
    async getPage(slug, locale) {
      const p = pageSeeds[slug];
      if (!p) return null;
      return {
        slug, title: p.title[locale], intro: p.intro[locale],
        sections: p.sections.map((s) => ({ heading: s.heading[locale], body: s.body[locale] })),
      };
    },
    async getActivePromo(locale, now = new Date()) {
      const t = now.toISOString();
      if (t < promoSeed.startsAt || t > promoSeed.endsAt) return null;
      return { id: promoSeed.id, text: promoSeed.text[locale], href: promoSeed.href, endsAt: promoSeed.endsAt };
    },
  };
};
