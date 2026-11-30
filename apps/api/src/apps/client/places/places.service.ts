import { Inject, Injectable } from "@nestjs/common";
import type { Locale, Place } from "@wayfin/types";
import { SUPPLIER } from "../../../integrations/supplier/supplier.module";
import type { HotelSupplier } from "../../../integrations/supplier/types";

@Injectable()
export class PlacesService {
  constructor(@Inject(SUPPLIER) private readonly supplier: HotelSupplier) {}

  suggest(text: string, locale: Locale): Promise<Place[]> {
    return this.supplier.suggestPlaces(text, locale);
  }
}
