import { 
  IsString, 
  IsOptional, 
  IsNumber
} from 'class-validator';

export class UpdateCourseDto {
  @IsString()
  @IsOptional()
  title: string;

  @IsString()
  @IsOptional()
  description: string;


  @IsOptional()
  price: number;
}
