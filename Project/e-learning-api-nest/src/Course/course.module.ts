import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';
import { CourseService } from './course.service';
import { Course } from './course.entity';
import { CourseController } from './course.controller';
import { UsersModule } from 'src/Users/users.module';


@Module({
  controllers: [CourseController],
  providers: [CourseService],
  exports: [CourseService],
  imports: [
    TypeOrmModule.forFeature([Course]),
    JwtModule,
    UsersModule,
    CloudinaryModule,
  ],
})
export class CourseModule {}