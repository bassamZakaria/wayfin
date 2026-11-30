import { Inject, Injectable } from "@nestjs/common";
import type { UserProfile } from "@wayfin/types";
import { MembersRepository } from "../../../data-service/repositories/members.repository";

@Injectable()
export class AdminMembersService {
  constructor(@Inject(MembersRepository) private readonly members: MembersRepository) {}

  list(): Promise<UserProfile[]> { return this.members.list(); }
}
