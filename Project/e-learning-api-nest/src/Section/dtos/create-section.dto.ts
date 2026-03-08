import { 
  IsString, 
  IsNotEmpty, 
} from 'class-validator';

export class CreateSectionsDto {
  @IsString()
  @IsNotEmpty()
  title: string;
}