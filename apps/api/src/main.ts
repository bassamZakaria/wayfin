import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { configureApp } from "./app";

const DEFAULT_PORT = 4100;

const app = configureApp(await NestFactory.create(AppModule, { bodyParser: false }));
await app.listen(Number(process.env.PORT ?? DEFAULT_PORT), "0.0.0.0");
