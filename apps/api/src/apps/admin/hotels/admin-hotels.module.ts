import { Module } from "@nestjs/common";
import { AdminHotelsController } from "./admin-hotels.controller";
import { AdminHotelsService } from "./admin-hotels.service";

@Module({ controllers: [AdminHotelsController], providers: [AdminHotelsService] })
export class AdminHotelsModule {}
