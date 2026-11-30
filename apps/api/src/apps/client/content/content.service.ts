import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { PageSlug, type Locale } from "@wayfin/types";
import { ContentRepository } from "../../../data-service/repositories/content.repository";

const NOT_FOUND = "Not found";

const found = <T>(value: T | null): T => {
  if (value === null) throw new NotFoundException(NOT_FOUND);
  return value;
};

const asSlug = (s: string): PageSlug | undefined => Object.values(PageSlug).find((v) => v === s);

@Injectable()
export class ContentService {
  constructor(@Inject(ContentRepository) private readonly content: ContentRepository) {}

  destinations(locale: Locale) { return this.content.getDestinations(locale); }
  async destination(id: string, locale: Locale) { return found(await this.content.getDestination(id, locale)); }
  packages(locale: Locale) { return this.content.getPackages(locale); }
  async package(id: string, locale: Locale) { return found(await this.content.getPackage(id, locale)); }
  plans(locale: Locale) { return this.content.getPlans(locale); }
  onboarding(locale: Locale) { return this.content.getOnboarding(locale); }
  promo(locale: Locale) { return this.content.getActivePromo(locale); }

  async page(slug: string, locale: Locale) {
    const s = asSlug(slug);
    return found(s ? await this.content.getPage(s, locale) : null);
  }
}
