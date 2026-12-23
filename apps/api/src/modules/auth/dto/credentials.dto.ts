import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsString, Length, MaxLength } from "class-validator";

abstract class EmailDto {
  @ApiProperty({ format: "email", maxLength: 254, example: "user@example.com" })
  @Transform(({ value }) =>
    typeof value === "string"
      ? value.trim().normalize("NFC").toLowerCase()
      : value,
  )
  @IsEmail()
  @MaxLength(254)
  email: string;
}

export class SignUpDto extends EmailDto {
  @ApiProperty({
    format: "password",
    minLength: 12,
    maxLength: 128,
    writeOnly: true,
  })
  @IsString()
  @Length(12, 128)
  password: string;
}

export class SignInDto extends EmailDto {
  @ApiProperty({
    format: "password",
    minLength: 1,
    maxLength: 128,
    writeOnly: true,
  })
  @IsString()
  @Length(1, 128)
  password: string;
}
