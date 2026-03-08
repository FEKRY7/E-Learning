import { IsBoolean, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateQuizDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsInt()
  @Min(1)
  duration: number; // seconds

  @IsInt()
  @Min(0)
  @IsOptional()
  passScore?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
