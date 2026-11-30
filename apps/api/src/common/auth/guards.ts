import { createHash, timingSafeEqual } from "node:crypto";
import { ForbiddenException, Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from "@nestjs/common";
import { Plan } from "@wayfin/types";
import type { SessionRequest } from "./session";

const requestOf = (ctx: ExecutionContext) => ctx.switchToHttp().getRequest<SessionRequest>();

export const isMember = (plan: Plan | undefined): boolean => plan !== undefined && plan !== Plan.enum.free;

@Injectable()
export class MemberGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const session = requestOf(ctx).session;
    if (!session) throw new UnauthorizedException("Members only");
    if (!isMember(session.plan)) throw new ForbiddenException("Members only");
    return true;
  }
}

@Injectable()
export class SignedInGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    if (!requestOf(ctx).session?.userId) throw new UnauthorizedException("Sign in first");
    return true;
  }
}

export const ADMIN_KEY_HEADER = "x-admin-key";
// shortcut: one shared admin key with a dev default, replace with per-admin accounts and roles before real staff use it
const DEV_ADMIN_KEY = "wayfin-dev-admin";

const adminKey = (): string | undefined => process.env.ADMIN_API_KEY || (process.env.NODE_ENV === "production" ? undefined : DEV_ADMIN_KEY);
const digest = (s: string) => createHash("sha256").update(s).digest();

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const expected = adminKey();
    const sent = requestOf(ctx).headers[ADMIN_KEY_HEADER];
    if (!expected || typeof sent !== "string" || !timingSafeEqual(digest(sent), digest(expected))) throw new UnauthorizedException("Admins only");
    return true;
  }
}
