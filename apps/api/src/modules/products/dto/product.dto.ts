import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsInt,
  IsString,
  IsUrl,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";

function trimText({ value }: { value: unknown }) {
  return typeof value === "string" ? value.trim() : value;
}

export class CreateProductDto {
  @ApiProperty({ example: "Ceramic mug", minLength: 1, maxLength: 120 })
  @Transform(trimText)
  @IsString()
  @Length(1, 120)
  name: string;

  @ApiProperty({ example: "A 350 ml mug", minLength: 1, maxLength: 2000 })
  @Transform(trimText)
  @IsString()
  @Length(1, 2000)
  description: string;

  @ApiProperty({
    type: "integer",
    minimum: 0,
    maximum: 2147483647,
    example: 129900,
    description: "Price in minor currency units.",
  })
  @IsInt()
  @Min(0)
  @Max(2147483647)
  priceMinor: number;

  @ApiPropertyOptional({
    type: String,
    format: "uri",
    maxLength: 2048,
    nullable: true,
  })
  @ValidateIf((_product, value) => value !== null && value !== undefined)
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(2048)
  imageUrl?: string | null;
}

export class UpdateProductDto extends PartialType(CreateProductDto, {
  skipNullProperties: false,
}) {}

export class ProductDto extends CreateProductDto {
  @ApiProperty({ format: "uuid" })
  id: string;

  @ApiProperty({ type: String, format: "uri", nullable: true })
  declare imageUrl: string | null;
}
