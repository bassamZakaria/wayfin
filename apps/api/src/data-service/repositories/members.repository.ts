import { Inject, Injectable } from "@nestjs/common";
import type { UserProfile } from "@wayfin/types";
import { DATABASE, type Database } from "../database/database";

export abstract class MembersRepository {
  abstract list(): Promise<UserProfile[]>;
  abstract get(uid: string): Promise<UserProfile | undefined>;
  abstract findOrCreateByEmail(candidate: UserProfile): Promise<UserProfile>;
  abstract save(member: UserProfile): Promise<UserProfile>;
}

@Injectable()
export class InMemoryMembersRepository implements MembersRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}
  async list() { return [...this.db.members.values()]; }
  async get(uid: string) { return this.db.members.get(uid); }
  async findOrCreateByEmail(candidate: UserProfile) {
    const existing = [...this.db.members.values()].find((m) => m.email === candidate.email);
    if (existing) return existing;
    this.db.members.set(candidate.uid, candidate);
    return candidate;
  }
  async save(member: UserProfile) { this.db.members.set(member.uid, member); return member; }
}
