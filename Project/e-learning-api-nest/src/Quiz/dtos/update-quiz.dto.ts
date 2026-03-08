import { IsBoolean, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class UpdateQuizDto {
  @IsString()
  @MinLength(3)
  @IsOptional()
  title?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  duration?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  passScore?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
