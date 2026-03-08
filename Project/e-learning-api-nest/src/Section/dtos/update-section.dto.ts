import { 
  IsString, 
  IsOptional, 
} from 'class-validator';

export class UpdateSectionsDto {
  @IsString()
  @IsOptional()
  title?: string;
}
