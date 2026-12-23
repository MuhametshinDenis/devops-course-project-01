import { Logger, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger("Bootstrap");

  app.enableCsrfProtection();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const config = app.get(ConfigService);
  const port = config.getOrThrow<number>("app.port");

  const swaggerConfig = new DocumentBuilder()
    .setTitle("MiniMarket API")
    .setDescription("Product catalog and account management")
    .setVersion("1.0")
    .addCookieAuth("__Host-sid", { type: "apiKey" }, "sessionCookie")
    .build();
  const documentFactory = () =>
    SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, documentFactory);

  await app.listen(port);
  logger.log(`Application is running on: ${await app.getUrl()}`);
}
await bootstrap();
