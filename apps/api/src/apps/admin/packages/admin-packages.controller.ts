import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Inject, Param, Put, UseGuards } from "@nestjs/common";
import { TravelPackageRecord } from "@wayfin/types";
import { AdminGuard } from "../../../common/auth/guards";
import { ZodValidationPipe } from "../../../common/validation/zod.pipe";
import { AdminPackagesService } from "./admin-packages.service";

@Controller("admin/packages")
@UseGuards(AdminGuard)
export class AdminPackagesController {
  constructor(@Inject(AdminPackagesService) private readonly packages: AdminPackagesService) {}

  @Get()
  list() { return this.packages.list(); }

  @Get(":id")
  get(@Param("id") id: string) { return this.packages.get(id); }

  @Put(":id")
  upsert(@Param("id") id: string, @Body(new ZodValidationPipe(TravelPackageRecord)) record: TravelPackageRecord) { return this.packages.upsert(id, record); }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string) { return this.packages.remove(id); }
}
