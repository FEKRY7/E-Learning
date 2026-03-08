import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JWTPayloadType } from 'src/untils/types';
import { Course } from 'src/Course/course.entity';
import { Quiz } from './quiz.entity';
import { CreateQuizDto } from './dtos/create-quiz.dto';
import { UpdateQuizDto } from './dtos/update-quiz.dto';
import { QuizResult } from './quiz-result.entity';
import { AddQuizResultDto } from './dtos/add-quiz-result.dto';

@Injectable()
export class QuizService {
    constructor(
        @InjectRepository(Quiz)
        private readonly quizRepository: Repository<Quiz>,

        @InjectRepository(Course)
        private readonly courseRepository: Repository<Course>,

        @InjectRepository(QuizResult)
        private readonly quizResultRepository: Repository<QuizResult>
    ) { }

    async addQuiz(
        courseId: number,
        dto: CreateQuizDto,
    ) {

        const course = await this.courseRepository.findOne({
            where: { id: courseId },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }


        const quiz = this.quizRepository.create({
            title: dto.title,
            duration: dto.duration,
            passScore: dto.passScore,
            isActive: dto.isActive,
            course: course,
        });


        return await this.quizRepository.save(quiz);
    }

    async updateQuiz(
        quizId: number,
        dto: UpdateQuizDto,
    ): Promise<Quiz> {
        
        const quiz = await this.quizRepository.findOne({
            where: { id: quizId },
        });

        if (!quiz) {
            throw new NotFoundException('Quiz not found');
        }

        quiz.title = dto.title ?? quiz.title;
        quiz.duration = dto.duration ?? quiz.duration;
        quiz.passScore = dto.passScore ?? quiz.passScore;
        quiz.isActive = dto.isActive ?? quiz.isActive;

        return await this.quizRepository.save(quiz);
    }

    async getAllQuizzes(): Promise<Quiz[]> {
        return await this.quizRepository.find({
            relations: ['course'],
            order: {
                createdAt: 'DESC',
            },
        });
    }


    async getQuiz(quizId: number): Promise<Quiz> {
        const quiz = await this.quizRepository.findOne({
            where: { id: quizId },
            relations: ['course', 'questions', 'questions.answers'],
        });

        if (!quiz) {
            throw new NotFoundException('Quiz not found');
        }

        return quiz;
    }




    async deleteQuiz(quizId: number): Promise<{ message: string }> {
        const quiz = await this.quizRepository.findOne({
            where: { id: quizId },
        });

        if (!quiz) {
            throw new NotFoundException('Quiz not found');
        }

        await this.quizRepository.remove(quiz);

        return { message: 'Quiz deleted successfully' };
    }

    async addQuizResult(
        payload: JWTPayloadType,
        quizId: number,
        dto: AddQuizResultDto,
    ) {
        const { score, passed } = dto;
        const userId = payload.id; 

        const quiz = await this.quizRepository.findOne({
            where: { id: quizId },
        });

        if (!quiz) {
            throw new NotFoundException('Quiz not found');
        }

        const existingResult = await this.quizResultRepository.findOne({
            where: {
                user: { id: userId },
                quiz: { id: quizId },
            },
        });

        if (existingResult) {
            throw new ForbiddenException('You already submitted this quiz');
        }

        const result = this.quizResultRepository.create({
            user: { id: userId },
            quiz: { id: quizId },
            score,
            passed,
        });

        return await this.quizResultRepository.save(result);
    }


}

// ?? = Nullish Coalescing Operator