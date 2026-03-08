import { IsBoolean, IsInt, IsNumber, Max, Min } from 'class-validator';

export class AddQuizResultDto {

  @IsNumber()
  @Min(0)
  @Max(100)
  score: number; // percentage

  @IsBoolean()
  passed: boolean;
}
