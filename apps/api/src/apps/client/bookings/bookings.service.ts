import { randomInt, randomUUID } from "node:crypto";
import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { fitsPackage } from "@wayfin/core";
import { BookingStatus, type Booking, type CreateBooking } from "@wayfin/types";
import { isMember } from "../../../common/auth/guards";
import type { Session } from "../../../data-service/database/database";
import { BookingsRepository } from "../../../data-service/repositories/bookings.repository";
import { ContentRepository } from "../../../data-service/repositories/content.repository";
import { PrebooksRepository } from "../../../data-service/repositories/prebooks.repository";
import { SUPPLIER } from "../../../integrations/supplier/supplier.module";
import type { HotelSupplier } from "../../../integrations/supplier/types";

const OFFER_GONE = "This offer is no longer available";
const NOT_FOUND = "Not found";
const VOUCHER_SPACE = 36 ** 6;

type Priced = Pick<Booking, "roomId" | "offerId" | "total" | "currency" | "hotelName" | "roomName">;

const voucherCode = () => `WF-${randomInt(VOUCHER_SPACE).toString(36).padStart(6, "0").toUpperCase()}`;
const pin = () => String(randomInt(1000, 10_000));

@Injectable()
export class BookingsService {
  constructor(
    @Inject(BookingsRepository) private readonly bookings: BookingsRepository,
    @Inject(PrebooksRepository) private readonly prebooks: PrebooksRepository,
    @Inject(ContentRepository) private readonly content: ContentRepository,
    @Inject(SUPPLIER) private readonly supplier: HotelSupplier,
  ) {}

  mine(uid: string): Promise<Booking[]> {
    return this.bookings.listByUser(uid);
  }

  async one(uid: string, id: string): Promise<Booking> {
    const booking = await this.bookings.get(id);
    if (!booking || booking.uid !== uid) throw new NotFoundException(NOT_FOUND);
    return booking;
  }

  async create(session: Session, uid: string, input: CreateBooking): Promise<Booking> {
    const member = isMember(session.plan);
    const priced = "prebookId" in input ? await this.fromPrebook(session, input, member) : await this.fromPackage(input, member);
    const { search } = input;
    return this.bookings.save({
      ...priced, id: randomUUID(), uid, hotelId: input.hotelId, checkIn: search.checkIn, checkOut: search.checkOut, travellers: search.travellers,
      leadGuest: input.leadGuest, status: BookingStatus.enum.confirmed, createdAt: new Date().toISOString(), voucherCode: voucherCode(), pin: pin(),
    });
  }

  private async fromPrebook(session: Session, input: Extract<CreateBooking, { prebookId: string }>, member: boolean): Promise<Priced> {
    const held = await this.prebooks.get(session.id, input.prebookId);
    if (!held) throw new NotFoundException(OFFER_GONE);
    const offer = await this.supplier.getRates(input.hotelId, input.search);
    const rate = offer?.rates.find((r) => r.offerId === held.offerId);
    if (!offer || !rate) throw new NotFoundException(OFFER_GONE);
    if (!(await this.prebooks.take(session.id, input.prebookId))) throw new NotFoundException(OFFER_GONE);
    return {
      roomId: rate.offerId, offerId: rate.offerId, total: member ? held.total : rate.publicTotal, currency: rate.currency,
      hotelName: offer.hotel.name, roomName: rate.roomName,
    };
  }

  private async fromPackage(input: Extract<CreateBooking, { packageId: string }>, member: boolean): Promise<Priced> {
    const { locale } = input.search;
    const pkg = await this.content.getPackage(input.packageId, locale);
    if (!pkg || !fitsPackage(pkg, input.hotelId, input.search)) throw new NotFoundException(OFFER_GONE);
    const hotel = await this.supplier.getHotel(pkg.hotelId, locale);
    return {
      roomId: pkg.id, offerId: undefined, total: member ? pkg.priceTotal : pkg.publicTotal, currency: pkg.currency,
      hotelName: hotel?.name, roomName: pkg.title,
    };
  }
}
