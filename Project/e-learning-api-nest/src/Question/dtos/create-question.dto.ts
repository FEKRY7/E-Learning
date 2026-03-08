import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { QuestionType } from 'src/untils/enums';

export class CreateQuestionDto {
  @IsString()
  @MinLength(5)
  text: string;

  @IsEnum(QuestionType)
  type: QuestionType;

  @IsInt()
  @Min(1)
  @IsOptional()
  points?: number;
}
