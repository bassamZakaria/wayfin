import { Body, Controller, HttpCode, HttpStatus, Inject, Post, UseGuards } from "@nestjs/common";
import { StaySearch } from "@wayfin/types";
import { z } from "zod";
import { isMember, MemberGuard } from "../../../common/auth/guards";
import { ActiveSession, CurrentSession, type RequestSession } from "../../../common/auth/session";
import type { Session } from "../../../data-service/database/database";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { StaysService } from "./stays.service";

const RatesBody = z.object({ hotelId: z.string().min(1), search: StaySearch });
const PrebookBody = z.object({ offerId: z.string().min(1) });

@Controller()
export class StaysController {
  constructor(@Inject(StaysService) private readonly stays: StaysService) {}

  @Post("stays")
  @HttpCode(HttpStatus.OK)
  search(@Body(new ZodValidationPipe(StaySearch)) q: StaySearch, @CurrentSession() { session }: RequestSession) {
    return this.stays.search(q, isMember(session?.plan));
  }

  @Post("rates")
  @HttpCode(HttpStatus.OK)
  rates(@Body(new ZodValidationPipe(RatesBody)) b: z.infer<typeof RatesBody>, @CurrentSession() { session }: RequestSession) {
    return this.stays.rates(b.hotelId, b.search, isMember(session?.plan));
  }

  @Post("prebook")
  @HttpCode(HttpStatus.OK)
  @UseGuards(MemberGuard)
  prebook(@Body(new ZodValidationPipe(PrebookBody)) b: z.infer<typeof PrebookBody>, @ActiveSession() session: Session) {
    return this.stays.prebook(session, b.offerId);
  }
}
