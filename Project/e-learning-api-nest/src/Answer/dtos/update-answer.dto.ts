import { IsOptional,IsBoolean, IsString, MinLength } from 'class-validator';

export class UpdateAnswerDto {
  
  @IsString()
  @MinLength(1)
  @IsOptional()
  text?: string;

  @IsBoolean()
  @IsOptional()
  isCorrect?: boolean;
}
