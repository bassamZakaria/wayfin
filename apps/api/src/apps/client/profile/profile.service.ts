import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { ProfileUpdate, UserProfile } from "@wayfin/types";
import { MembersRepository } from "../../../data-service/repositories/members.repository";

@Injectable()
export class ProfileService {
  constructor(@Inject(MembersRepository) private readonly members: MembersRepository) {}

  async get(uid: string): Promise<UserProfile> {
    const member = await this.members.get(uid);
    if (!member) throw new NotFoundException("Not found");
    return member;
  }

  async update(uid: string, patch: ProfileUpdate): Promise<UserProfile> {
    return this.members.save({ ...(await this.get(uid)), ...patch });
  }
}
