import { Body, Controller, Get, Inject, Param, Patch, UseGuards } from "@nestjs/common";
import { BookingStatus } from "@wayfin/types";
import { z } from "zod";
import { AdminGuard } from "../../../common/auth/guards";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { AdminBookingsService } from "./admin-bookings.service";

const StatusBody = z.object({ status: BookingStatus }).strict();

@Controller("admin/bookings")
@UseGuards(AdminGuard)
export class AdminBookingsController {
  constructor(@Inject(AdminBookingsService) private readonly bookings: AdminBookingsService) {}

  @Get()
  list() { return this.bookings.list(); }

  @Patch(":id")
  setStatus(@Param("id") id: string, @Body(new ZodValidationPipe(StatusBody)) b: z.infer<typeof StatusBody>) {
    return this.bookings.setStatus(id, b.status);
  }
}
