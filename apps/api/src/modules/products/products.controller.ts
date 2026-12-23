import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import {
  CreateProductDto,
  ProductDto,
  UpdateProductDto,
} from "./dto/product.dto.js";
import { ProductAdminGuard } from "./product-admin.guard.js";
import { ProductsService } from "./products.service.js";

@ApiTags("Products")
@ApiCookieAuth("sessionCookie")
@ApiUnauthorizedResponse({ description: "A valid session is required." })
@Controller("products")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @ApiOperation({ summary: "List catalog products" })
  @ApiOkResponse({ type: [ProductDto] })
  list() {
    return this.products.list();
  }

  @Get(":id")
  @ApiOperation({ summary: "Read a product" })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: ProductDto })
  @ApiBadRequestResponse({ description: "Invalid product ID." })
  @ApiNotFoundResponse({ description: "Product not found." })
  get(@Param("id", ParseUUIDPipe) id: string) {
    return this.products.get(id);
  }

  @Post()
  @UseGuards(ProductAdminGuard)
  @ApiOperation({ summary: "Create a product as an administrator" })
  @ApiCreatedResponse({ type: ProductDto })
  @ApiBadRequestResponse({ description: "Invalid product fields." })
  @ApiForbiddenResponse({
    description:
      "Administrator access is required and cross-origin writes are rejected.",
  })
  create(@Body() data: CreateProductDto) {
    return this.products.create(data);
  }

  @Patch(":id")
  @UseGuards(ProductAdminGuard)
  @ApiOperation({ summary: "Update a product as an administrator" })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiOkResponse({ type: ProductDto })
  @ApiBadRequestResponse({ description: "Invalid product ID or fields." })
  @ApiForbiddenResponse({
    description:
      "Administrator access is required and cross-origin writes are rejected.",
  })
  @ApiNotFoundResponse({ description: "Product not found." })
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() data: UpdateProductDto,
  ) {
    return this.products.update(id, data);
  }

  @Delete(":id")
  @HttpCode(204)
  @UseGuards(ProductAdminGuard)
  @ApiOperation({ summary: "Delete a product as an administrator" })
  @ApiParam({ name: "id", format: "uuid" })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: "Invalid product ID." })
  @ApiForbiddenResponse({
    description:
      "Administrator access is required and cross-origin writes are rejected.",
  })
  @ApiNotFoundResponse({ description: "Product not found." })
  async delete(@Param("id", ParseUUIDPipe) id: string) {
    await this.products.delete(id);
  }
}
