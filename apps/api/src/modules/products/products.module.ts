import { Module } from "@nestjs/common";
import { ProductAdminGuard } from "./product-admin.guard.js";
import { ProductsController } from "./products.controller.js";
import { ProductsRepository } from "./products.repository.js";
import { ProductsService } from "./products.service.js";

@Module({
  controllers: [ProductsController],
  providers: [ProductsRepository, ProductsService, ProductAdminGuard],
})
export class ProductsModule {}
