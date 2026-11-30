import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { forGuests } from "@wayfin/core";
import type { PrebookResult, StayOffer, StaySearch } from "@wayfin/types";
import type { Session } from "../../../data-service/database/database";
import { PrebooksRepository } from "../../../data-service/repositories/prebooks.repository";
import { SUPPLIER } from "../../../integrations/supplier/supplier.module";
import type { HotelSupplier } from "../../../integrations/supplier/types";

@Injectable()
export class StaysService {
  constructor(
    @Inject(SUPPLIER) private readonly supplier: HotelSupplier,
    @Inject(PrebooksRepository) private readonly prebooks: PrebooksRepository,
  ) {}

  async search(q: StaySearch, member: boolean): Promise<StayOffer[]> {
    const offers = await this.supplier.searchStays(q);
    return member ? offers : offers.map(forGuests);
  }

  async rates(hotelId: string, q: StaySearch, member: boolean): Promise<StayOffer> {
    const offer = await this.supplier.getRates(hotelId, q);
    if (!offer) throw new NotFoundException("No rooms for these dates");
    return member ? offer : forGuests(offer);
  }

  async prebook(session: Session, offerId: string): Promise<PrebookResult> {
    const result = await this.supplier.prebook(offerId);
    await this.prebooks.save({ sessionId: session.id, prebookId: result.prebookId, offerId: result.offerId, total: result.total });
    return result;
  }
}
