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
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { QuestionService } from './question.service';
import { CreateQuestionDto } from './dtos/create-question.dto';

@Controller('/api/question')
export class QuestionController {
    constructor(private readonly questionService: QuestionService) { }

    // GET: /api/question/:id
    @Get(':id')
        @Roles(UserType.ADMIN, UserType.USER)
        @UseGuards(AuthRolesGuard)
    async getQuestionById(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.questionService.getQuestionById(id);
    }

    // GET: /api/question/byquiz/:quizId
    @Get('byquiz/:quizId')
    @Roles(UserType.ADMIN, UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getQuestionsByQuiz(
        @Param('quizId', ParseIntPipe) quizId: number,
    ) {
        return this.questionService.getQuestionsByQuiz(quizId);
    }

    // POST: /api/question/:quizId
    @Post(':quizId')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async createQuestion(
        @Param('quizId', ParseIntPipe) quizId: number,
        @Body() dto: CreateQuestionDto,
    ) {
        return this.questionService.addQuestion(quizId, dto);
    }

    // PATCH: /api/question/:id
    @Patch(':id')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async updateQuestion(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CreateQuestionDto,
    ) {
        return this.questionService.updateQuestion(id, dto);
    }

    // DELETE: /api/question/:id
    @Delete(':id')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async deleteQuestion(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.questionService.deleteQuestion(id);
    }
}
