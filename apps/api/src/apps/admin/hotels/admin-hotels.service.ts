import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Hotel } from "@wayfin/types";
import { CACHE, type Cache } from "../../../common/caching/cache";
import { HotelsRepository } from "../../../data-service/repositories/hotels.repository";

@Injectable()
export class AdminHotelsService {
  constructor(
    @Inject(HotelsRepository) private readonly hotels: HotelsRepository,
    @Inject(CACHE) private readonly cache: Cache,
  ) {}

  list(): Promise<Hotel[]> { return this.hotels.list(); }

  async get(id: string): Promise<Hotel> {
    const hotel = await this.hotels.get(id);
    if (!hotel) throw new NotFoundException("Hotel not found");
    return hotel;
  }

  async upsert(id: string, hotel: Hotel): Promise<Hotel> {
    if (hotel.id !== id) throw new BadRequestException("Hotel id does not match the URL");
    const saved = await this.hotels.save(hotel);
    this.cache.clear();
    return saved;
  }
}
