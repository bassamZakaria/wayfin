import { Module } from "@nestjs/common";
import { AdminPackagesController } from "./admin-packages.controller";
import { AdminPackagesService } from "./admin-packages.service";

@Module({ controllers: [AdminPackagesController], providers: [AdminPackagesService] })
export class AdminPackagesModule {}
