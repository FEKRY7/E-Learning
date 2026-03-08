import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { JWTPayloadType } from 'src/untils/types';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { QuizService } from './quiz.service';
import { CreateQuizDto } from './dtos/create-quiz.dto';
import { UpdateQuizDto } from './dtos/update-quiz.dto';
import { AddQuizResultDto } from './dtos/add-quiz-result.dto';

@Controller('/api/quiz')
export class QuizController {
    constructor(private readonly quizService: QuizService) { }

    // GET: /api/quiz
    @Get()
    @Roles(UserType.ADMIN, UserType.USER)
    @UseGuards(AuthRolesGuard)
    async GetAllQuizzes() {
        return this.quizService.getAllQuizzes();
    }

    // GET: /api/quiz/:quizId
    @Get(':quizId')
    @Roles(UserType.ADMIN, UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getQuizById(
        @Param('quizId', ParseIntPipe) quizId: number,
    ) {
        return this.quizService.getQuiz(quizId);
    }

    // POST: /api/quiz/:courseId
    @Post(':courseId')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async createQuiz(
        @Param('courseId', ParseIntPipe) courseId: number,
        @Body() dto: CreateQuizDto,
    ) {
        return this.quizService.addQuiz(courseId, dto);
    }

    // PATCH: /api/quiz/:quizId
    @Patch(':quizId')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async updateQuiz(
        @Param('quizId', ParseIntPipe) quizId: number,
        @Body() dto: UpdateQuizDto,
    ) {
        return this.quizService.updateQuiz(quizId, dto);
    }

    // DELETE: /api/quiz/:quizId
    @Delete(':quizId')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async deleteQuiz(
        @Param('quizId', ParseIntPipe) quizId: number,
    ) {
        return this.quizService.deleteQuiz(quizId);
    }

    // POST: /api/quiz/result/:quizId
    @Post('result/:quizId')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async AddQuizResult(
        @CurrentUser() payload: JWTPayloadType,
        @Param('quizId', ParseIntPipe) quizId: number,
        @Body() dto: AddQuizResultDto,
    ) {
        return this.quizService.addQuizResult(payload,quizId, dto);
    }

}
