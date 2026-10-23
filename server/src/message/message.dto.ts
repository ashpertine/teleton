import { IsNumber, IsDefined, IsNotEmpty, IsString} from "class-validator";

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
