import { Controller, Get, Inject, Query } from "@nestjs/common";
import type { z } from "zod";
import { PlacesQuery } from "../../../common/validation/query";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { PlacesService } from "./places.service";

@Controller("places")
export class PlacesController {
  constructor(@Inject(PlacesService) private readonly places: PlacesService) {}

  @Get()
  suggest(@Query(new ZodValidationPipe(PlacesQuery)) { q, locale }: z.infer<typeof PlacesQuery>) {
    return this.places.suggest(q, locale);
  }
}
