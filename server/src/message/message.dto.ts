import { IsNumber, IsDefined, IsNotEmpty, IsString, IsArray, ArrayNotEmpty } from "class-validator";

export class NewMessageDto {
  @IsDefined()
  @IsNumber()
  userId: number

  @IsDefined()
  @IsNumber()
  groupId: number

  @IsNotEmpty()
  @IsString()
  messageValue: string
}

// TODO: add read receipts
export class ReadMessageDto {
  @IsDefined()
  @IsNumber()
  groupId: number

  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  messageIds: number[]
}
