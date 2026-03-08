import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { EnrollmentService } from 'src/Enrollment/enrollment.service';
import { CURRENT_USER_KEY } from 'src/untils/constants';
import { JWTPayloadType } from 'src/untils/types';

@Injectable()
export class InstructorGuard implements CanActivate {
  constructor(
    private readonly enrollmentService: EnrollmentService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();

    const payload: JWTPayloadType = request[CURRENT_USER_KEY];

    if (!payload) {
      throw new ForbiddenException('User not authenticated');
    }

    const courseId = Number(request.params.courseId);

    if (!courseId) {
      throw new ForbiddenException('CourseId not provided');
    }

    await this.enrollmentService.checkInstructor(courseId, payload);

    return true;
  }
}
