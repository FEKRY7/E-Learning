import { 
  IsString, 
  IsOptional, 
} from 'class-validator';

export class UpdateVideoDto {
  @IsString()
  @IsOptional()
  duration?: string;

  @IsString()
  @IsOptional()
  resolution?: string;

  @IsString()
  @IsOptional()
  file_size?: string;
}
