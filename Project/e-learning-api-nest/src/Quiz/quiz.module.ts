import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { Quiz } from './quiz.entity';
import { Course } from 'src/Course/course.entity';
import { QuizResult } from './quiz-result.entity';
import { QuizController } from './quiz.controller';
import { QuizService } from './quiz.service';


@Module({
  controllers: [QuizController],
  providers: [QuizService],
  exports: [QuizService],
  imports: [
    TypeOrmModule.forFeature([Quiz,Course,QuizResult]),
    forwardRef(() => UsersModule),
    JwtModule,
  ],
})
export class QuizsModule {}