import { IsNotEmpty, IsNumber, IsString, ValidateIf } from "class-validator";

export class NewDmDto {
  @IsNotEmpty()
  @IsNumber()
  toUser: number

  @ValidateIf((o) => o.inviteMsg !== null)
  @IsNotEmpty()
  @IsString()
  inviteMsg: string | null
}