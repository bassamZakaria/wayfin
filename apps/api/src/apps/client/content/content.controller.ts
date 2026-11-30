import { Controller, Get, Inject, Param, Query, Res } from "@nestjs/common";
import type { ServerResponse } from "node:http";
import type { z } from "zod";
import { sendJson } from "../../../common/http/send-json";
import { LocaleQuery } from "../../../common/validation/query";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { ContentService } from "./content.service";

type LocaleQuery = z.infer<typeof LocaleQuery>;
const locale = new ZodValidationPipe(LocaleQuery);

@Controller("content")
export class ContentController {
  constructor(@Inject(ContentService) private readonly content: ContentService) {}

  @Get("destinations")
  destinations(@Query(locale) q: LocaleQuery) { return this.content.destinations(q.locale); }

  @Get("destinations/:id")
  destination(@Param("id") id: string, @Query(locale) q: LocaleQuery) { return this.content.destination(id, q.locale); }

  @Get("packages")
  packages(@Query(locale) q: LocaleQuery) { return this.content.packages(q.locale); }

  @Get("packages/:id")
  package(@Param("id") id: string, @Query(locale) q: LocaleQuery) { return this.content.package(id, q.locale); }

  @Get("plans")
  plans(@Query(locale) q: LocaleQuery) { return this.content.plans(q.locale); }

  @Get("onboarding")
  onboarding(@Query(locale) q: LocaleQuery) { return this.content.onboarding(q.locale); }

  // Nest sends an empty body for a null return; clients parse this one as JSON, so null must go out as "null".
  @Get("promo")
  async promo(@Query(locale) q: LocaleQuery, @Res() res: ServerResponse) { sendJson(res, await this.content.promo(q.locale)); }

  @Get("pages/:slug")
  page(@Param("slug") slug: string, @Query(locale) q: LocaleQuery) { return this.content.page(slug, q.locale); }
}
