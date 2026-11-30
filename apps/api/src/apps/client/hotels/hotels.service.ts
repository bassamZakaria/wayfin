import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { HotelContent, Locale } from "@wayfin/types";
import { SUPPLIER } from "../../../integrations/supplier/supplier.module";
import type { HotelSupplier } from "../../../integrations/supplier/types";

@Injectable()
export class HotelsService {
  constructor(@Inject(SUPPLIER) private readonly supplier: HotelSupplier) {}

  async get(id: string, locale: Locale): Promise<HotelContent> {
    const hotel = await this.supplier.getHotel(id, locale);
    if (!hotel) throw new NotFoundException("Hotel not found");
    return hotel;
  }
}
