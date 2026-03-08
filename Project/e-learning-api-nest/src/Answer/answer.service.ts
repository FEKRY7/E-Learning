import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Answer } from './answer.entity';
import { Question } from 'src/Question/question.entity';
import { CreateAnswerDto } from './dtos/create-answer.dto';
import { UpdateAnswerDto } from './dtos/update-answer.dto';

@Injectable()
export class AnswerService {
    constructor(
        @InjectRepository(Answer)
        private readonly answerRepository: Repository<Answer>,
        @InjectRepository(Question)
        private readonly questionRepository: Repository<Question>,
    ) { }

    public async addAnswer(
        questionId: number,
        dto: CreateAnswerDto,
    ): Promise<Answer> {
        const question = await this.questionRepository.findOne({
            where: { id: questionId },
            relations: ['answers'],
        });

        if (!question) {
            throw new NotFoundException('Question not found');
        }

        if (dto.isCorrect) {
            const alreadyHasCorrect = question.answers.some(
                (a) => a.isCorrect === true,
            );

            if (alreadyHasCorrect) {
                throw new BadRequestException(
                    'This question already has a correct answer',
                );
            }
        }

        const answer = this.answerRepository.create({
            text: dto.text,
            isCorrect: dto.isCorrect,
            question: question,
        });

        return await this.answerRepository.save(answer);
    }


    public async updateAnswer(
        answerId: number,
        dto: UpdateAnswerDto,
    ): Promise<Answer> {
        const answer = await this.answerRepository.findOne({
            where: { id: answerId },
            relations: ['question', 'question.answers'],
        });

        if (!answer) {
            throw new NotFoundException('Answer not found');
        }

        if (dto.isCorrect) {
            const hasAnotherCorrect = answer.question.answers.some(
                (a) => a.isCorrect && a.id !== answer.id,
            );

            if (hasAnotherCorrect) {
                throw new BadRequestException(
                    'This question already has another correct answer',
                );
            }
        }

        answer.text = dto.text ?? answer.text;
        answer.isCorrect = dto.isCorrect ?? answer.isCorrect;

        return await this.answerRepository.save(answer);
    }


    public async deleteAnswer(answerId: number): Promise<{ message: string }> {
        const answer = await this.answerRepository.findOne({
            where: { id: answerId },
        });

        if (!answer) {
            throw new NotFoundException('Answer not found');
        }

        await this.answerRepository.remove(answer);

        return { message: 'Answer deleted successfully' };
    }

    public async getAnswerById(answerId: number): Promise<Answer> {
        const answer = await this.answerRepository.findOne({
            where: { id: answerId },
            relations: ['question', 'question.quiz'],
        });

        if (!answer) {
            throw new NotFoundException('Answer not found');
        }

        return answer;
    }


    public async getAllAnswers(): Promise<Answer[]> {
        return await this.answerRepository.find({
            relations: ['question', 'question.quiz'],
            order: {
                createdAt: 'DESC',
            },
        });
    }
}
