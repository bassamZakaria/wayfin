import { createParamDecorator, UnauthorizedException, type ExecutionContext } from "@nestjs/common";
import type { SessionRequest } from "./session";

export const CurrentUserId = createParamDecorator((_: unknown, ctx: ExecutionContext): string => {
  const uid = ctx.switchToHttp().getRequest<SessionRequest>().session?.userId;
  if (!uid) throw new UnauthorizedException("Sign in first");
  return uid;
});
