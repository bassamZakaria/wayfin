import { Inject, Injectable } from "@nestjs/common";
import type { TravelPackageRecord } from "@wayfin/types";
import { DATABASE, type Database } from "../database/database";

export abstract class PackagesRepository {
  abstract list(): Promise<TravelPackageRecord[]>;
  abstract get(id: string): Promise<TravelPackageRecord | undefined>;
  abstract save(record: TravelPackageRecord): Promise<TravelPackageRecord>;
  abstract delete(id: string): Promise<boolean>;
}

@Injectable()
export class InMemoryPackagesRepository implements PackagesRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}
  async list() { return [...this.db.packages.values()]; }
  async get(id: string) { return this.db.packages.get(id); }
  async save(record: TravelPackageRecord) { this.db.packages.set(record.id, record); return record; }
  async delete(id: string) { return this.db.packages.delete(id); }
}
