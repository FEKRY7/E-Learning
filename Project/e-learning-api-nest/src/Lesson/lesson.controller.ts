import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { LessonService } from './lesson.service';
import { CreateLessonDto } from './dtos/create-lesson.dto';
import { UpdateLessonDto } from './dtos/update-lesson.dto';
import { AuthGuard } from 'src/guards/auth.guard';
import { InstructorGuard } from 'src/guards/Instructor.guard';

@Controller('/api/lesson')
export class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  // GET: /api/lesson
  @Get()
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async getAllLessons() {
    return this.lessonService.getAll();
  }

  // GET: /api/lesson/:id
  @Get(':id')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async getlessonById(
    @Param('id') id: number,
  ) {
    return this.lessonService.getById(id);
  }

// POST: /:courseId/:sectionId
  @Post(':courseId/:sectionId')
  @UseGuards(AuthGuard, InstructorGuard)
  async createLesson(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Body() createLessonDto: CreateLessonDto,
  ) {
    return this.lessonService.createLesson(
      sectionId,
      createLessonDto,
      courseId,
    );
  }

  // PUT: /api/lesson/:id/:sectionId
  @Put('/:id/:sectionId')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async updatelesson(
      @Param('id') id: number,
      @Param('sectionId') sectionId: number,
      @Body() updateLessonDto: UpdateLessonDto,
  ) {
    return this.lessonService.updateLesson(id, sectionId, updateLessonDto);
  }

  // DELETE: /api/lesson/:id
  @Delete(':id')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async deletelesson(
    @Param('id') id: number,
  ) {
    return this.lessonService.deleteLesson(id);
  }
}
