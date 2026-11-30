import { Inject, Injectable } from "@nestjs/common";
import { DATABASE, type Database, type Session } from "../database/database";

export abstract class SessionsRepository {
  abstract get(id: string): Promise<Session | undefined>;
  abstract save(session: Session): Promise<Session>;
  abstract delete(id: string): Promise<void>;
}

@Injectable()
export class InMemorySessionsRepository implements SessionsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}
  async get(id: string) { return this.db.sessions.get(id); }
  async save(session: Session) { this.db.sessions.set(session.id, session); return session; }
  async delete(id: string) { this.db.sessions.delete(id); }
}
