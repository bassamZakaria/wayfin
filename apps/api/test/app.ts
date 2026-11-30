import "reflect-metadata";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { configureApp } from "../src/app";
import { HotelsRepository } from "../src/data-service/repositories/hotels.repository";
import { createMockSupplier } from "../src/integrations/supplier/mock";
import { RAW_SUPPLIER } from "../src/integrations/supplier/supplier.module";
import type { HotelSupplier } from "../src/integrations/supplier/types";

export const search = (over: Record<string, unknown> = {}) => ({
  destinationId: "ist", checkIn: "2027-03-08", checkOut: "2027-03-12", travellers: { adults: 2, children: 0, rooms: 1 }, locale: "en", ...over,
});

export const createTestApp = async () => {
  let supplier: HotelSupplier | undefined;
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(RAW_SUPPLIER)
    .useFactory({ factory: (hotels: HotelsRepository) => (supplier = createMockSupplier({ latencyMs: 0, catalog: () => hotels.list() })), inject: [HotelsRepository] })
    .compile();
  const app = configureApp(moduleRef.createNestApplication({ bodyParser: false, logger: false }));
  await app.init();
  if (!supplier) throw new Error("supplier was not built");
  return { app, http: () => request(app.getHttpServer()), agent: () => request.agent(app.getHttpServer()), supplier };
};

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;
