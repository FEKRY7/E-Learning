import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateCourseDto {

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;


  @IsNotEmpty()
  price: number;
}
