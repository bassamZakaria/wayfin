import type { INestApplication } from "@nestjs/common";
import { jsonBody } from "./common/http/json-body";

export const API_PREFIX = "api";

// The app must be created with { bodyParser: false }: jsonBody replaces Nest's parser to keep the 415/400 contract.
export const configureApp = (app: INestApplication): INestApplication => {
  const express: { disable(setting: string): void } = app.getHttpAdapter().getInstance();
  express.disable("x-powered-by");
  app.use(jsonBody);
  app.setGlobalPrefix(API_PREFIX);
  app.enableShutdownHooks();
  return app;
};
