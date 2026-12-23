import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import type { CreateProductDto, UpdateProductDto } from "./dto/product.dto.js";
import { ProductsRepository } from "./products.repository.js";

@Injectable()
export class ProductsService {
  constructor(private readonly products: ProductsRepository) {}

  list() {
    return this.products.list();
  }

  async get(id: string) {
    const product = await this.products.findById(id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    return product;
  }

  create(data: CreateProductDto) {
    return this.products.create(data);
  }

  async update(id: string, data: UpdateProductDto) {
    if (Object.keys(data).length === 0) {
      return this.get(id);
    }

    try {
      return await this.products.update(id, data);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException("Product not found");
      }
      throw error;
    }
  }

  async delete(id: string) {
    const { count } = await this.products.delete(id);
    if (count === 0) {
      throw new NotFoundException("Product not found");
    }
  }
}
