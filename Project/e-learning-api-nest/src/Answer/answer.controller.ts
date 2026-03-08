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
import { AnswerService } from './Answer.service';
import { CreateAnswerDto } from './dtos/create-answer.dto';
import { UpdateAnswerDto } from './dtos/update-answer.dto';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';

@Controller('/api/answer')
export class AnswerController {
    constructor(private readonly answerService: AnswerService) { }

    // GET: /api/answer/:answerId
    @Get(':id')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async GetAnswerById(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.answerService.getAnswerById(id);
    }

    // GET: /api/answer
    @Get()
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async GetAllAnswer() {
        return this.answerService.getAllAnswers();
    }

    // POST: /api/answer/:questionId
    @Post(':questionId')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async createAnswer(
        @Param('questionId', ParseIntPipe) questionId: number,
        @Body() dto: CreateAnswerDto,
    ) {
        return this.answerService.addAnswer(questionId, dto);
    }

    // PATCH: /api/answer/:answerId
    @Patch(':answerId')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async updateAnswer(
        @Param('answerId', ParseIntPipe) answerId: number,
        @Body() dto: UpdateAnswerDto,
    ) {
        return this.answerService.updateAnswer(answerId, dto);
    }

    // DELETE: /api/category/:answerId
    @Delete(':answerId')
    @Roles(UserType.ADMIN)
    @UseGuards(AuthRolesGuard)
    async deleteAnswer(
        @Param('answerId', ParseIntPipe) answerId: number,
    ) {
        return this.answerService.deleteAnswer(answerId);
    }

}
