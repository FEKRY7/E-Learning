import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JWTPayloadType } from 'src/untils/types';
import { Enrollment } from './enrollment.entity';
import { Course } from 'src/Course/course.entity';
import { User } from 'src/Users/users.entity';
import { EnrollmentType } from 'src/untils/enums';

@Injectable()
export class EnrollmentService {
    constructor(
        @InjectRepository(Enrollment)
        private readonly enrollmentRepository: Repository<Enrollment>,

        @InjectRepository(Course)
        private readonly courseRepository: Repository<Course>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }


    public async addEnrollment(payload: JWTPayloadType, courseId: number): Promise<Enrollment> {

        const course = await this.courseRepository.findOne({
            where: { id: courseId },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        const userId = payload.id;

        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }


        const existingEnrollment = await this.enrollmentRepository.findOne({
            where: {
                user: { id: userId },
                course: { id: courseId },
            },
        });

        if (existingEnrollment) {
            throw new BadRequestException(
                'User is already enrolled in this course',
            );
        }

        const enrollment = this.enrollmentRepository.create({
            user,
            course,
            role: EnrollmentType.INSTRUCTOR
        });

        return await this.enrollmentRepository.save(enrollment);
    }

    public async getUserEnrollments(userId: number): Promise<Enrollment[]> {

        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }


        const enrollments = await this.enrollmentRepository.find({
            where: {
                user: { id: userId },
            },
            relations: ['course'], 
            order: {
                createdAt: 'DESC',
            },
        });

        return enrollments;
    }


    public async getAllEnrollments(page = 1, limit = 5) {
        const [data, total] = await this.enrollmentRepository.findAndCount({
            relations: ['user', 'course'],
            skip: (page - 1) * limit,
            take: limit,
            order: { createdAt: 'DESC' },
        });

        return {
            total,
            page,
            limit,
            data,
        };
    }


    public async getUserEnrollmentById(
        payload: JWTPayloadType,
        enrollmentId: number,
    ): Promise<Enrollment> {
        const userId = payload.id;
        const enrollment = await this.enrollmentRepository.findOne({
            where: {
                id: enrollmentId,
                user: { id: userId },
            },
            relations: ['course'],
        });

        if (!enrollment) {
            throw new NotFoundException('Enrollment not found');
        }

        return enrollment;
    }


    public async deleteUserEnrollment(
        payload: JWTPayloadType,
        enrollmentId: number,
    ): Promise<{ message: string }> {
        const userId = payload.id;
        const enrollment = await this.enrollmentRepository.findOne({
            where: {
                id: enrollmentId,
                user: { id: userId },
            },
        });

        if (!enrollment) {
            throw new NotFoundException('Enrollment not found');
        }

        await this.enrollmentRepository.remove(enrollment);

        return { message: 'Enrollment removed successfully' };
    }

    public async checkInstructor(courseId: number, payload: JWTPayloadType) {

        const userId = payload.id;
        const enrollment = await this.enrollmentRepository.findOne({
            where: {
                course: { id: courseId },
                user: { id: userId },
                role: EnrollmentType.INSTRUCTOR,
            },
        });

        if (!enrollment) {
            throw new ForbiddenException('You are not instructor of this course');
        }
    }


}




