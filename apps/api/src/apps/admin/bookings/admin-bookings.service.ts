import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Booking, BookingStatus } from "@wayfin/types";
import { BookingsRepository } from "../../../data-service/repositories/bookings.repository";

@Injectable()
export class AdminBookingsService {
  constructor(@Inject(BookingsRepository) private readonly bookings: BookingsRepository) {}

  list(): Promise<Booking[]> { return this.bookings.list(); }

  async setStatus(id: string, status: BookingStatus): Promise<Booking> {
    const booking = await this.bookings.get(id);
    if (!booking) throw new NotFoundException("Not found");
    return this.bookings.save({ ...booking, status });
  }
}
