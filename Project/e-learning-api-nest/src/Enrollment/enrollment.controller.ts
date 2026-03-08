import {
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { JWTPayloadType } from 'src/untils/types';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { EnrollmentService } from './enrollment.service';

@Controller('/api/enrollment')
export class EnrollmentController {
    constructor(private readonly enrollmentService: EnrollmentService) { }

    // POST: /api/enrollment/:courseId
    @Post(':courseId')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async AddEnrollment(
        @CurrentUser() payload: JWTPayloadType,
        @Param('courseId', ParseIntPipe) courseId: number,
    ) {
        return this.enrollmentService.addEnrollment(payload, courseId);
    }

    // GET: /api/enrollment/:userId 
    @Get(':userId')
    async GetUserEnrollments(
        @Param('userId', ParseIntPipe) userId: number,
    ) {
        return this.enrollmentService.getUserEnrollments(userId);
    }

    //GET: /api/enrollment?page=2&limit=10
    @Get()
    async getAllEnrollments(
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 5,
    ) {
        return this.enrollmentService.getAllEnrollments(
            Number(page),
            Number(limit),
        );
    }

    // GET: /api/enrollment/:enrollmentId
    @Get(':enrollmentId')
    async GetUserEnrollmentById(
        @CurrentUser() payload: JWTPayloadType,
        @Param('enrollmentId', ParseIntPipe) enrollmentId: number,
    ) {
        return this.enrollmentService.getUserEnrollmentById(payload, enrollmentId);
    }


    // DELETE: /api/enrollment/:enrollmentId
    @Delete(':enrollmentId')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async DeleteUserEnrollment(
        @CurrentUser() payload: JWTPayloadType,
        @Param('enrollmentId', ParseIntPipe) enrollmentId: number,
    ) {
        return this.enrollmentService.deleteUserEnrollment(payload, enrollmentId);
    }

}
