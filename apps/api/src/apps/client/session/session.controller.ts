import { Body, Controller, Get, Header, HttpCode, HttpStatus, Inject, Post, Res } from "@nestjs/common";
import type { ServerResponse } from "node:http";
import { Plan, SignIn } from "@wayfin/types";
import { z } from "zod";
import { CurrentSession, type RequestSession } from "../../../common/auth/session";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { SessionService } from "./session.service";

const PlanBody = z.object({ plan: Plan });

@Controller("session")
export class SessionController {
  constructor(@Inject(SessionService) private readonly sessions: SessionService) {}

  @Get()
  @Header("cache-control", "no-store")
  read(@CurrentSession() { session }: RequestSession) {
    return { plan: this.sessions.planOf(session) };
  }

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  setPlan(@Body(new ZodValidationPipe(PlanBody)) b: z.infer<typeof PlanBody>, @CurrentSession() current: RequestSession, @Res({ passthrough: true }) res: ServerResponse) {
    return this.sessions.setPlan(current, b.plan, res);
  }

  @Post("token")
  @HttpCode(HttpStatus.OK)
  @Header("cache-control", "no-store")
  token() {
    return this.sessions.token();
  }

  @Post("sign-in")
  @HttpCode(HttpStatus.OK)
  @Header("cache-control", "no-store")
  signIn(@Body(new ZodValidationPipe(SignIn)) b: SignIn, @CurrentSession() current: RequestSession, @Res({ passthrough: true }) res: ServerResponse) {
    return this.sessions.signIn(current, b, res);
  }

  @Post("sign-out")
  @HttpCode(HttpStatus.NO_CONTENT)
  signOut(@CurrentSession() current: RequestSession, @Res({ passthrough: true }) res: ServerResponse) {
    return this.sessions.signOut(current, res);
  }
}
