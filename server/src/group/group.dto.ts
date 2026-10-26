import { IsNotEmpty, IsNumber, IsString, ValidateIf } from "class-validator";

export class NewDmDto {
  @IsNotEmpty()
  @IsNumber()
  toUser: number

  @ValidateIf((o) => { 
    return o.inviteMsg ?? null !== null 
  })
  @IsNotEmpty()
  @IsString()
  inviteMsg: string | null
}

export class JoinGroupDto {
  @IsNotEmpty()
  @IsNumber()
  groupId: number
}