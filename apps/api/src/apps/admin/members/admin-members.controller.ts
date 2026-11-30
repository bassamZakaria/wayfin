import { Controller, Get, Inject, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../../../common/auth/guards";
import { AdminMembersService } from "./admin-members.service";

@Controller("admin/members")
@UseGuards(AdminGuard)
export class AdminMembersController {
  constructor(@Inject(AdminMembersService) private readonly members: AdminMembersService) {}

  @Get()
  list() { return this.members.list(); }
}
