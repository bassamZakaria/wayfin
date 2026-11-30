import { Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { AdminBookingsModule } from "./apps/admin/bookings/admin-bookings.module";
import { AdminHotelsModule } from "./apps/admin/hotels/admin-hotels.module";
import { AdminMembersModule } from "./apps/admin/members/admin-members.module";
import { AdminPackagesModule } from "./apps/admin/packages/admin-packages.module";
import { BookingsModule } from "./apps/client/bookings/bookings.module";
import { ContentModule } from "./apps/client/content/content.module";
import { HotelsModule } from "./apps/client/hotels/hotels.module";
import { PlacesModule } from "./apps/client/places/places.module";
import { ProfileModule } from "./apps/client/profile/profile.module";
import { SessionModule } from "./apps/client/session/session.module";
import { StaysModule } from "./apps/client/stays/stays.module";
import { SessionResolver } from "./common/auth/session";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter";
import { DataServiceModule } from "./data-service/data-service.module";
import { SupplierModule } from "./integrations/supplier/supplier.module";

@Module({
  imports: [
    DataServiceModule, SupplierModule,
    StaysModule, HotelsModule, PlacesModule, ContentModule, SessionModule, BookingsModule, ProfileModule,
    AdminHotelsModule, AdminBookingsModule, AdminMembersModule, AdminPackagesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: SessionResolver },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
  ],
})
export class AppModule {}
