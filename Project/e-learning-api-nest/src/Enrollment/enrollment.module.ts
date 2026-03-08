import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { Enrollment } from './enrollment.entity';
import { Course } from 'src/Course/course.entity';
import { User } from 'src/Users/users.entity';
import { EnrollmentService } from './enrollment.service';
import { EnrollmentController } from './enrollment.controller';
import { UsersModule } from 'src/Users/users.module';


@Module({
  controllers: [EnrollmentController],
  providers: [EnrollmentService],
  exports: [EnrollmentService],
  imports: [
    TypeOrmModule.forFeature([Enrollment,Course,User]),
    JwtModule,
    UsersModule
  ],
})
export class EnrollmentsModule {}