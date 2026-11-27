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

export class ReadMessageDto {
  @IsDefined()
  @IsNumber()
  groupId: number

  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  messageIds: number[]
}

export class EditMessageDto {
  @IsDefined()
  @IsNumber()
  messageId: number

  @IsDefined()
  @IsNumber()
  groupId: number

  @IsNotEmpty()
  @IsString()
  messageValue: string
}

export class DeleteMessageDto {
    @IsDefined()
  @IsNumber()
  messageId: number

  @IsDefined()
  @IsNumber()
  groupId: number
}