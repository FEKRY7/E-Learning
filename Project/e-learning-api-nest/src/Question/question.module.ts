import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { QuestionController } from './question.controller';
import { QuestionService } from './question.service';
import { Question } from './question.entity';
import { Quiz } from 'src/Quiz/quiz.entity';
import { Answer } from 'src/Answer/answer.entity';


@Module({
  controllers: [QuestionController],
  providers: [QuestionService],
  exports: [QuestionService],
  imports: [
    TypeOrmModule.forFeature([Question,Quiz,Answer]),
    forwardRef(() => UsersModule),
    JwtModule,
  ],
})
export class QuestionModule {}