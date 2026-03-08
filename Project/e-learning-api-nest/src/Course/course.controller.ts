import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
    Query,
    UploadedFiles,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { CourseService } from './course.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CreateCourseDto } from './dtos/create-course.dto';
import { UpdateCourseDto } from './dtos/update-course.dto';

@Controller('/api/course')
export class CourseController {
    constructor(private readonly courseService: CourseService) { }

    // GET: /api/course
    @Get()
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getAllCourse() {
        return this.courseService.GetAllCourseOnBorad();
    }

    // GET: /api/courses/:id
    @Get(':id')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getCourseById(
    @Param('id', ParseIntPipe) id: number,
    ) {
      return this.courseService.getCourse(id);
    }


    // POST: /api/course
    @Post()
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    @UseInterceptors(
        FileFieldsInterceptor([{ name: 'poster_url', maxCount: 1 }])
    )
    async createCourse(
        @Body() createCourseDto: CreateCourseDto,
        @UploadedFiles() files: { poster_url?: Express.Multer.File[] }
    ) {
        const posterUrl = files.poster_url?.[0];
        return this.courseService.CreateCourse(createCourseDto, posterUrl);
    }

    // PUT: /api/Course/:id
    @Put(':id')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    @UseInterceptors(
        FileFieldsInterceptor([{ name: 'poster_url', maxCount: 1 }])
    )
    async updateCourse(
        @Param('id') id: number,
        @Body() updateCourseDto: UpdateCourseDto,
        @UploadedFiles() files?: { poster_url?: Express.Multer.File[] },
    ) {
        const safeFiles = files || {};
        const posterUrl = safeFiles.poster_url?.[0];
        return this.courseService.UpdateCourse(id, updateCourseDto, posterUrl);
    }

    // DELETE: /api/course/:id
    @Delete(':id')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async deleteCourse(
        @Param('id') id: number,
    ) {
        return this.courseService.deleteCourse(id);
    }
}
