import { 
  IsString, 
  IsOptional, 
} from 'class-validator';

export class UpdateLessonDto {
  @IsString()
  @IsOptional()
  title?: string;
}
