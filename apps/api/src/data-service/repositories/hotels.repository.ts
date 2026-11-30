import { Inject, Injectable } from "@nestjs/common";
import type { Hotel } from "@wayfin/types";
import { DATABASE, type Database } from "../database/database";

export abstract class HotelsRepository {
  abstract list(): Promise<Hotel[]>;
  abstract get(id: string): Promise<Hotel | undefined>;
  abstract save(hotel: Hotel): Promise<Hotel>;
}

@Injectable()
export class InMemoryHotelsRepository implements HotelsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}
  async list() { return [...this.db.hotels.values()]; }
  async get(id: string) { return this.db.hotels.get(id); }
  async save(hotel: Hotel) { this.db.hotels.set(hotel.id, hotel); return hotel; }
}
