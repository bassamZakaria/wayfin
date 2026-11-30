import { Inject, Injectable } from "@nestjs/common";
import type { Booking } from "@wayfin/types";
import { DATABASE, type Database } from "../database/database";

export abstract class BookingsRepository {
  abstract list(): Promise<Booking[]>;
  abstract listByUser(uid: string): Promise<Booking[]>;
  abstract get(id: string): Promise<Booking | undefined>;
  abstract save(booking: Booking): Promise<Booking>;
}

@Injectable()
export class InMemoryBookingsRepository implements BookingsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}
  async list() { return [...this.db.bookings.values()]; }
  async listByUser(uid: string) { return [...this.db.bookings.values()].filter((b) => b.uid === uid); }
  async get(id: string) { return this.db.bookings.get(id); }
  async save(booking: Booking) { this.db.bookings.set(booking.id, booking); return booking; }
}
