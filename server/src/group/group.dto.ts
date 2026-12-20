import { ArrayMinSize, IsArray, IsNotEmpty, IsNumber, IsString, MinLength, ValidateIf } from "class-validator";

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

export class newGrpDto {
  @IsArray()
  @ArrayMinSize(2)
  @IsNumber({}, { each: true })
  selectedUsers: number[]

  @IsNotEmpty()
  @IsString()
  @MinLength(5)
  name: string
}

export class modifyGroupDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(5)
  name: string


  @IsNotEmpty()
  @IsString()
  description: string
}

export class JoinGroupDto {
  @IsNotEmpty()
  @IsNumber()
  groupId: number
}
