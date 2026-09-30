import { Matches, MinLength, MaxLength } from "class-validator";
const usernameMinLength = 3;
const usernameMaxLength = 20;
const passwordMinLength = 8;

export class CreateUserDto {
  @MinLength(usernameMinLength)
  @MaxLength(usernameMaxLength)
  @Matches(/^\w+$/, {
    message: "username can only contain letters, numbers, and underscores"
  })
  username: string;

  @MinLength(passwordMinLength)
  password: string;

  @MinLength(passwordMinLength)
  confirmPassword: string;
}