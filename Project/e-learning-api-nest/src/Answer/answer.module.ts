import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { AnswerController } from './answer.controller';
import { AnswerService } from './Answer.service';
import { Answer } from './answer.entity';
import { Question } from '../Question/question.entity';


@Module({
  controllers: [AnswerController],
  providers: [AnswerService],
  exports: [AnswerService],
  imports: [
    TypeOrmModule.forFeature([Answer,Question]),
    forwardRef(() => UsersModule),
    JwtModule,
  ],
})
export class AnswersModule {}