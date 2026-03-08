import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    Length,
    MinLength,
    MaxLength,
} from 'class-validator';
import { UserType } from 'src/untils/enums';
import { Match } from '../decorators/match.decorator'; // Custom validator

export class RegisterDto {

    @IsString()
    @Length(2, 100)
    @IsNotEmpty()
    userName: string;

    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    email: string;

    @IsString()
    @MinLength(5)
    @IsNotEmpty()
    password: string;

    @IsString()
    @MinLength(5)
    @Match('password', { message: 'Passwords do not match' })
    confirmPassword: string;

    @IsEnum(UserType)
    @IsOptional()
    role?: UserType;

    @IsString()
    @Length(8, 15)
    @IsNotEmpty()
    phone: string;
}
