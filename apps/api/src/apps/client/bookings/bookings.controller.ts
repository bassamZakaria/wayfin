import { Body, Controller, Get, Header, Inject, Param, Post, UseGuards } from "@nestjs/common";
import { CreateBooking } from "@wayfin/types";
import { SignedInGuard } from "../../../common/auth/guards";
import { ActiveSession } from "../../../common/auth/session";
import { CurrentUserId } from "../../../common/auth/user";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import type { Session } from "../../../data-service/database/database";
import { BookingsService } from "./bookings.service";

@Controller("bookings")
@UseGuards(SignedInGuard)
export class BookingsController {
  constructor(@Inject(BookingsService) private readonly bookings: BookingsService) {}

  @Get()
  @Header("cache-control", "no-store")
  mine(@CurrentUserId() uid: string) {
    return this.bookings.mine(uid);
  }

  @Get(":id")
  @Header("cache-control", "no-store")
  one(@CurrentUserId() uid: string, @Param("id") id: string) {
    return this.bookings.one(uid, id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(CreateBooking)) b: CreateBooking, @ActiveSession() session: Session, @CurrentUserId() uid: string) {
    return this.bookings.create(session, uid, b);
  }
}
