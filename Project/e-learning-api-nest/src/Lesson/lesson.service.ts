import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from './lesson.entity';
import { Section } from 'src/Section/section.entity';
import { CreateLessonDto } from './dtos/create-lesson.dto';
import { UpdateLessonDto } from './dtos/update-lesson.dto';
import { CourseService } from 'src/Course/course.service';
import { NotificationService } from 'src/Notifications/notification.service';

@Injectable()
export class LessonService {
    constructor(
        @InjectRepository(Lesson)
        private readonly lessonRepository: Repository<Lesson>,
        @InjectRepository(Section)
        private sectionRepository: Repository<Section>,
        private readonly courseService: CourseService,
        private readonly notificationService: NotificationService
    ) { }

    public async createLesson(
        sectionId: number,
        createLessonDto: CreateLessonDto,
        courseId: number,
    ) {

        const section = await this.sectionRepository.findOne({
            where: { id: sectionId, course: { id: courseId } },
            relations: ['course'],
        });

        if (!section) {
            throw new NotFoundException('Section not found in this course');
        }

        const lesson = this.lessonRepository.create({
            title: createLessonDto.title,
            section,
        });

        const lessonSave = await this.lessonRepository.save(lesson);

        const course = await this.courseService.getCourse(courseId);

        if (!course || !course.enrollments?.length) {
            throw new NotFoundException('Course not found or has no enrolled students');
        }

        const students = course.enrollments.map((e) => e.user);

        await Promise.all(
            students.map((student) =>
                this.notificationService.sendToUser(student.id, {
                    title: 'New Lesson Added',
                    body: `A new lesson "${lessonSave.title}" was added to your course.`,
                })
            )
        );

        return {
            message: 'Lesson created successfully',
            lesson: lessonSave,
        };
    }

    public async getAll(): Promise<Lesson[]> {
        return await this.lessonRepository.find({
            relations: ['videos', 'documents', 'section'],
            order: { createdAt: 'ASC' },
        });
    }

    public async getById(id: number): Promise<Lesson> {
        const lesson = await this.lessonRepository.findOne({
            where: { id },
            relations: ['videos', 'documents', 'section'],
        });

        if (!lesson) throw new NotFoundException('Lesson not found');

        return lesson;
    }


    public async updateLesson(
        id: number,
        sectionId: number,
        updateLessonDto: UpdateLessonDto,
    ) {

        const lesson = await this.getById(id);

        if (sectionId) {
            const section = await this.sectionRepository.findOne({
                where: { id: sectionId },
            });

            if (!section) throw new NotFoundException('Section not found');

            lesson.section = section;
        }

        if (updateLessonDto.title) {
            lesson.title = updateLessonDto.title;
        }

        const updatedLesson = await this.lessonRepository.save(lesson);

        return { message: 'Lesson updated successfully', updatedLesson };
    }

    public async deleteLesson(id: number) {

        const lesson = await this.getById(id);

        await this.lessonRepository.remove(lesson);

        return { message: 'Document deleted successfully' };
    }

}
