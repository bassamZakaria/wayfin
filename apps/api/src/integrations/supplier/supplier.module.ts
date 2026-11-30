import { Global, Module } from "@nestjs/common";
import { CACHE, InMemoryCache, type Cache } from "../../common/caching/cache";
import { HotelsRepository } from "../../data-service/repositories/hotels.repository";
import { withCache } from "./cached";
import { createMockSupplier } from "./mock";
import type { HotelSupplier } from "./types";

export const RAW_SUPPLIER = Symbol("RawSupplier");
export const SUPPLIER = Symbol("Supplier");

@Global()
@Module({
  providers: [
    { provide: CACHE, useFactory: () => new InMemoryCache() },
    // shortcut: mock supplier only, add a LiteAPI/GTBeds adapter here when a key exists
    { provide: RAW_SUPPLIER, useFactory: (hotels: HotelsRepository) => createMockSupplier({ catalog: () => hotels.list() }), inject: [HotelsRepository] },
    { provide: SUPPLIER, useFactory: (raw: HotelSupplier, cache: Cache) => withCache(raw, cache), inject: [RAW_SUPPLIER, CACHE] },
  ],
  exports: [SUPPLIER, CACHE],
})
export class SupplierModule {}
