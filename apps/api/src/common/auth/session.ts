import { createParamDecorator, Inject, Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from "@nestjs/common";
import type { ServerResponse } from "node:http";
import { ApiErrorCode, Plan } from "@wayfin/types";
import type { Session } from "../../data-service/database/database";
import { MembersRepository } from "../../data-service/repositories/members.repository";
import { SessionsRepository } from "../../data-service/repositories/sessions.repository";
import type { JsonRequest } from "../http/json-body";

export const SESSION_COOKIE = "wf_sid";
const YEAR_SECONDS = 60 * 60 * 24 * 365;

export enum SessionTransport { Cookie = "cookie", Bearer = "bearer" }

export type SessionRequest = JsonRequest & { session?: Session; transport?: SessionTransport };

const cookieValue = (header: string | undefined, name: string): string | undefined =>
  header?.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

const bearer = (header: string | undefined): string | undefined => header?.match(/^Bearer ([\w-]{1,200})$/)?.[1];

const cookie = (value: string, maxAge: number) =>
  `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;

export const setSessionCookie = (res: ServerResponse, id: string) => res.setHeader("set-cookie", cookie(id, YEAR_SECONDS));
export const clearSessionCookie = (res: ServerResponse) => res.setHeader("set-cookie", cookie("", 0));

@Injectable()
export class SessionResolver implements CanActivate {
  constructor(
    @Inject(SessionsRepository) private readonly sessions: SessionsRepository,
    @Inject(MembersRepository) private readonly members: MembersRepository,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<SessionRequest>();
    const token = bearer(req.headers.authorization);
    const id = token ?? cookieValue(req.headers.cookie, SESSION_COOKIE);
    req.transport = token ? SessionTransport.Bearer : SessionTransport.Cookie;
    const session = id ? await this.sessions.get(id) : undefined;
    if (token && !session) throw new UnauthorizedException({ message: "Unknown session", code: ApiErrorCode.SessionUnknown });
    // The member record owns a signed-in plan; a session row only keeps a guest plan.
    req.session = session?.userId ? { ...session, plan: (await this.members.get(session.userId))?.plan ?? Plan.enum.free } : session;
    return true;
  }
}

export type RequestSession = { session?: Session; transport: SessionTransport };

export const CurrentSession = createParamDecorator((_: unknown, ctx: ExecutionContext): RequestSession => {
  const req = ctx.switchToHttp().getRequest<SessionRequest>();
  return { session: req.session, transport: req.transport ?? SessionTransport.Cookie };
});

export const ActiveSession = createParamDecorator((_: unknown, ctx: ExecutionContext): Session => {
  const session = ctx.switchToHttp().getRequest<SessionRequest>().session;
  if (!session) throw new UnauthorizedException("Members only");
  return session;
});
