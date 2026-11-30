import { Body, Controller, Get, Header, Inject, Put, UseGuards } from "@nestjs/common";
import { ProfileUpdate } from "@wayfin/types";
import { SignedInGuard } from "../../../common/auth/guards";
import { CurrentUserId } from "../../../common/auth/user";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { ProfileService } from "./profile.service";

@Controller("profile")
@UseGuards(SignedInGuard)
export class ProfileController {
  constructor(@Inject(ProfileService) private readonly profiles: ProfileService) {}

  @Get()
  @Header("cache-control", "no-store")
  get(@CurrentUserId() uid: string) {
    return this.profiles.get(uid);
  }

  @Put()
  update(@CurrentUserId() uid: string, @Body(new ZodValidationPipe(ProfileUpdate)) patch: ProfileUpdate) {
    return this.profiles.update(uid, patch);
  }
}
