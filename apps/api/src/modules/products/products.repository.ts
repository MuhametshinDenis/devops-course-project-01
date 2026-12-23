import { Injectable } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma/client.js";
import { DatabaseService } from "../../infra/database/database.service.js";

@Injectable()
export class ProductsRepository {
  constructor(private readonly database: DatabaseService) {}

  list() {
    return this.database.product.findMany({
      orderBy: [{ name: "asc" }, { id: "asc" }],
    });
  }

  findById(id: string) {
    return this.database.product.findUnique({ where: { id } });
  }

  create(data: Prisma.ProductCreateInput) {
    return this.database.product.create({ data });
  }

  update(id: string, data: Prisma.ProductUpdateInput) {
    return this.database.product.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.database.product.deleteMany({ where: { id } });
  }
}
