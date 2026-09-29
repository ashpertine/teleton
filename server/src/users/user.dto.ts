import { Length, IsNotEmpty, NotContains } from "class-validator";

export class CreateUserDto {
  @IsNotEmpty()
  @Length(5)
  username: string;

  @IsNotEmpty()
  @Length(8)
  password: string;

  @IsNotEmpty()
  @Length(8)
  confirmPassword: string;
}