import { Module, ValidationPipe } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_PIPE } from "@nestjs/core";
import { ProductsModule } from "./modules/products/products.module.js";
import { InitModule } from "./modules/init/init.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import appConfig from "./configs/app.config.js";
import databaseConfig from "./configs/database.config.js";
import { InfraModule } from "./infra/infra.module.js";

@Module({
  imports: [
    InfraModule,
    AuthModule,
    InitModule,
    ProductsModule,
    ConfigModule.forRoot({
      envFilePath: "../../.env",
      expandVariables: true,
      load: [appConfig, databaseConfig],
      isGlobal: true,
      cache: true,
    }),
  ],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({ transform: true, whitelist: true }),
    },
  ],
})
export class AppModule {}
