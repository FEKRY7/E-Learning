import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { Lesson } from './lesson.entity';
import { Section } from 'src/Section/section.entity';
import { Video } from 'src/Video/video.entity';
import { Document } from 'src/Document/document.entity';
import { LessonController } from './lesson.controller';
import { LessonService } from './lesson.service';
import { NotificationModule } from '../Notifications/notification.module';
import { CourseModule } from 'src/Course/course.module';
import { EnrollmentsModule } from 'src/Enrollment/enrollment.module';

@Module({
  controllers: [LessonController],
  providers: [LessonService],
  exports: [LessonService],
  imports: [
    TypeOrmModule.forFeature([Lesson,Section,Video,Document]),
    UsersModule,
    JwtModule,
    NotificationModule,
    CourseModule,
    EnrollmentsModule,
  ],
})
export class LessonsModule {}