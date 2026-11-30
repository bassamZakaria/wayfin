import { Global, Module } from "@nestjs/common";
import { DATABASE, createDatabase, type Database } from "./database/database";
import { BookingsRepository, InMemoryBookingsRepository } from "./repositories/bookings.repository";
import { ContentRepository, createContentStore } from "./repositories/content.repository";
import { HotelsRepository, InMemoryHotelsRepository } from "./repositories/hotels.repository";
import { InMemoryMembersRepository, MembersRepository } from "./repositories/members.repository";
import { InMemoryPackagesRepository, PackagesRepository } from "./repositories/packages.repository";
import { InMemoryPrebooksRepository, PrebooksRepository } from "./repositories/prebooks.repository";
import { InMemorySessionsRepository, SessionsRepository } from "./repositories/sessions.repository";

const repositories = [
  { provide: SessionsRepository, useClass: InMemorySessionsRepository },
  { provide: MembersRepository, useClass: InMemoryMembersRepository },
  { provide: BookingsRepository, useClass: InMemoryBookingsRepository },
  { provide: PrebooksRepository, useClass: InMemoryPrebooksRepository },
  { provide: HotelsRepository, useClass: InMemoryHotelsRepository },
  { provide: PackagesRepository, useClass: InMemoryPackagesRepository },
  { provide: ContentRepository, useFactory: (db: Database) => createContentStore(db), inject: [DATABASE] },
];

@Global()
@Module({
  providers: [{ provide: DATABASE, useFactory: createDatabase }, ...repositories],
  exports: repositories.map((r) => r.provide),
})
export class DataServiceModule {}
