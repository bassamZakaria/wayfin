import { randomBytes, randomUUID } from "node:crypto";
import type { ServerResponse } from "node:http";
import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { Plan, UserProfile, type SessionToken, type SignIn } from "@wayfin/types";
import { clearSessionCookie, setSessionCookie, SessionTransport, type RequestSession } from "../../../common/auth/session";
import type { Session } from "../../../data-service/database/database";
import { MembersRepository } from "../../../data-service/repositories/members.repository";
import { SessionsRepository } from "../../../data-service/repositories/sessions.repository";

const newSessionId = () => randomBytes(32).toString("base64url");

// shortcut: no passwords and sessions never expire (mock auth), verify a real identity token and add expiry before launch
@Injectable()
export class SessionService {
  constructor(
    @Inject(SessionsRepository) private readonly sessions: SessionsRepository,
    @Inject(MembersRepository) private readonly members: MembersRepository,
  ) {}

  planOf(session: Session | undefined): Plan {
    return session?.plan ?? Plan.enum.free;
  }

  // shortcut: the plan is taken as sent because there is no billing yet, set it from a payment webhook once Stripe lands
  async setPlan({ session }: RequestSession, plan: Plan, res: ServerResponse): Promise<void> {
    if (!session && plan === Plan.enum.free) return;
    const current = session ?? (await this.open(res, {}));
    await this.sessions.save({ ...current, plan });
    const member = current.userId ? await this.members.get(current.userId) : undefined;
    if (member) await this.members.save({ ...member, plan });
  }

  async token(): Promise<SessionToken> {
    const session = await this.sessions.save({ id: newSessionId(), plan: Plan.enum.free });
    return { token: session.id };
  }

  async signIn({ session, transport }: RequestSession, input: SignIn, res: ServerResponse): Promise<UserProfile> {
    const member = (await this.members.findByEmail(input.email))
      ?? (await this.members.save(UserProfile.parse({ uid: randomUUID(), email: input.email, fullName: input.name ?? input.email.split("@")[0] })));
    if (transport === SessionTransport.Bearer) {
      if (!session) throw new UnauthorizedException("Unknown session");
      await this.sessions.save({ ...session, userId: member.uid });
      return member;
    }
    if (session) await this.sessions.delete(session.id);
    await this.open(res, { plan: session?.plan, userId: member.uid });
    return member;
  }

  async signOut({ session, transport }: RequestSession, res: ServerResponse): Promise<void> {
    if (session) await this.sessions.delete(session.id);
    if (transport === SessionTransport.Cookie) clearSessionCookie(res);
  }

  private async open(res: ServerResponse, { plan = Plan.enum.free, userId }: { plan?: Plan; userId?: string }): Promise<Session> {
    const session = await this.sessions.save({ id: newSessionId(), plan, userId });
    setSessionCookie(res, session.id);
    return session;
  }
}
