import { 
  IsString, 
  IsNotEmpty, 
} from 'class-validator';

export class CreateVideoDto {
  @IsString()
  @IsNotEmpty()
  duration: string;

  @IsString()
  @IsNotEmpty()
  resolution: string;

  @IsString()
  @IsNotEmpty()
  file_size: string;
}
