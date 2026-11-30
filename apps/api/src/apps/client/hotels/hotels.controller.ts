import { Controller, Get, Inject, Param, Query } from "@nestjs/common";
import type { z } from "zod";
import { LocaleQuery } from "../../../common/validation/query";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { HotelsService } from "./hotels.service";

@Controller("hotels")
export class HotelsController {
  constructor(@Inject(HotelsService) private readonly hotels: HotelsService) {}

  @Get(":id")
  get(@Param("id") id: string, @Query(new ZodValidationPipe(LocaleQuery)) { locale }: z.infer<typeof LocaleQuery>) {
    return this.hotels.get(id, locale);
  }
}
