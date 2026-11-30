import { Body, Controller, Get, Inject, Param, Put, UseGuards } from "@nestjs/common";
import { Hotel } from "@wayfin/types";
import { AdminGuard } from "../../../common/auth/guards";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { AdminHotelsService } from "./admin-hotels.service";

@Controller("admin/hotels")
@UseGuards(AdminGuard)
export class AdminHotelsController {
  constructor(@Inject(AdminHotelsService) private readonly hotels: AdminHotelsService) {}

  @Get()
  list() { return this.hotels.list(); }

  @Get(":id")
  get(@Param("id") id: string) { return this.hotels.get(id); }

  @Put(":id")
  upsert(@Param("id") id: string, @Body(new ZodValidationPipe(Hotel)) hotel: Hotel) { return this.hotels.upsert(id, hotel); }
}
