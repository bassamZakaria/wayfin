import { Inject, Injectable } from "@nestjs/common";
import { DATABASE, type Database, type Prebook } from "../database/database";

export abstract class PrebooksRepository {
  abstract save(prebook: Prebook): Promise<Prebook>;
  abstract get(sessionId: string, prebookId: string): Promise<Prebook | undefined>;
  abstract take(sessionId: string, prebookId: string): Promise<Prebook | undefined>;
}

const key = (sessionId: string, prebookId: string) => `${sessionId}|${prebookId}`;

// shortcut: prebooks never expire, add a TTL matching the supplier's hold time with a real supplier
@Injectable()
export class InMemoryPrebooksRepository implements PrebooksRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}
  async save(prebook: Prebook) { this.db.prebooks.set(key(prebook.sessionId, prebook.prebookId), prebook); return prebook; }
  async get(sessionId: string, prebookId: string) { return this.db.prebooks.get(key(sessionId, prebookId)); }
  async take(sessionId: string, prebookId: string) {
    const k = key(sessionId, prebookId);
    const prebook = this.db.prebooks.get(k);
    this.db.prebooks.delete(k);
    return prebook;
  }
}
