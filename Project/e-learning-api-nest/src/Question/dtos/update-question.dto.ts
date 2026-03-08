import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { QuestionType } from 'src/untils/enums';

export class UpdateQuestionDto {
  @IsString()
  @MinLength(5)
  @IsOptional()
  text?: string;

  @IsEnum(QuestionType)
  @IsOptional()
  type?: QuestionType;

  @IsInt()
  @Min(1)
  @IsOptional()
  points?: number;
}
