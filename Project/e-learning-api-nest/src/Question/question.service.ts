import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from './question.entity';
import { Quiz } from 'src/Quiz/quiz.entity';
import { CreateQuestionDto } from './dtos/create-question.dto';
import { UpdateQuestionDto } from './dtos/update-question.dto';

@Injectable()
export class QuestionService {
  constructor(
    @InjectRepository(Question)
    private readonly questionRepository: Repository<Question>,

    @InjectRepository(Quiz)
    private readonly quizRepository: Repository<Quiz>,
  ) {}


  public async addQuestion(
    quizId: number,
    dto: CreateQuestionDto,
  ): Promise<Question> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
      relations: ['questions'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const question = this.questionRepository.create({
      text: dto.text,
      type: dto.type,
      points: dto.points,
      quiz: quiz,
    });

    return await this.questionRepository.save(question);
  }

 public async updateQuestion(
  questionId: number,
  dto: UpdateQuestionDto,
): Promise<Question> {

  const question = await this.questionRepository.findOne({
    where: { id: questionId },
  });

  if (!question) {
    throw new NotFoundException('Question not found');
  }

  question.text = dto.text ?? question.text;
  question.type = dto.type ?? question.type;
  question.points = dto.points ?? question.points;

  return await this.questionRepository.save(question);
}


async deleteQuestion(questionId: number): Promise<{ message: string }> {
  const question = await this.questionRepository.findOne({
    where: { id: questionId },
  });

  if (!question) {
    throw new NotFoundException('Question not found');
  }

  await this.questionRepository.remove(question);

  return { message: 'Question deleted successfully' };
}

async getQuestionsByQuiz(quizId: number): Promise<Question[]> {
  const quiz = await this.quizRepository.findOne({
    where: { id: quizId },
    relations: ['questions', 'questions.answers'],
  });

  if (!quiz) {
    throw new NotFoundException('Quiz not found');
  }

  return quiz.questions;
}


async getQuestionById(questionId: number): Promise<Question> {
  const question = await this.questionRepository.findOne({
    where: { id: questionId },
    relations: ['answers', 'quiz'],
  });

  if (!question) {
    throw new NotFoundException('Question not found');
  }

  return question;
}

}
