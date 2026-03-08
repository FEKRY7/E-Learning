import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './course.entity';
import { CreateCourseDto } from './dtos/create-course.dto';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { UpdateCourseDto } from './dtos/update-course.dto';

@Injectable()
export class CourseService {
    constructor(
        @InjectRepository(Course)
        private readonly courseRepository: Repository<Course>,
        private readonly cloudinaryService: CloudinaryService,
    ) { }

    public async GetAllCourseOnBorad() {
        const AllCourse = await this.courseRepository.find({})
        return { message: 'Done', AllCourse };
    }

    public async getCourse(id: number): Promise<Course> {
        return await this.courseRepository
            .createQueryBuilder('course')
            .leftJoinAndSelect('course.sections', 'section')
            .leftJoinAndSelect('section.lessons', 'lesson')
            .leftJoinAndSelect('course.enrollments', 'enrollment')
            .leftJoinAndSelect('enrollment.user', 'student')
            .where('course.id = :id', { id })
            .orderBy({
                'section.createdAt': 'ASC',
                'lesson.createdAt': 'ASC',
            })
            .getOne();
    }



    public async CreateCourse(
        createCourseDto: CreateCourseDto,
        posterUrl: Express.Multer.File,
    ) {
        if (!posterUrl) {
            throw new BadRequestException('Poster file is required');
        }
        const { title, description, price } = createCourseDto;

        // Upload poster to Cloudinary
        const uploadResult =
            await this.cloudinaryService.uploadPosterImage(posterUrl);

        // Create a new Course
        const newCourse = this.courseRepository.create({
            title,
            description,
            price,
            poster_url: {
                secure_url: uploadResult.secure_url,
                public_id: uploadResult.public_id,
            },
        });

        // Save Course to the database
        const course = await this.courseRepository.save(newCourse);


        return { message: 'Course created successfully', course };
    }

    public async UpdateCourse(
        id: number,
        updateCourseDto: UpdateCourseDto,
        posterUrl?: Express.Multer.File,
    ) {
        const { title, description, price } = updateCourseDto;

        // Retrieve the Course to be updated
        const existingCourse = await this.courseRepository.findOneBy({ id });
        if (!existingCourse) {
            throw new BadRequestException('Course not found');
        }

        // Upload the new course to Cloudinary (if provided)
        let updatedposterUrl = existingCourse.poster_url;
        if (posterUrl) {
            const uploadResult =
                await this.cloudinaryService.uploadPosterImage(posterUrl);

            // Delete the existing posterUrl from Cloudinary if present
            if (existingCourse.poster_url?.public_id) {
                await this.cloudinaryService.destroyImage(
                    existingCourse.poster_url.public_id,
                );
            }

            updatedposterUrl = {
                secure_url: uploadResult.secure_url,
                public_id: uploadResult.public_id,
            };
        }

        // Update the course fields
        existingCourse.title = title || existingCourse.title;
        existingCourse.price = price || existingCourse.price;
        existingCourse.description = description || existingCourse.description;
        existingCourse.poster_url = updatedposterUrl;
        existingCourse.updatedAt = new Date();

        // Save the updated course
        const updatedCourse =
            await this.courseRepository.save(existingCourse);

        return { message: 'Course updated successfully', updatedCourse };
    }

    public async deleteCourse(id: number) {

        // Retrieve the course
        const course = await this.courseRepository.findOneBy({ id });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        // Delete the Course poster from Cloudinary if it exists
        if (course.poster_url?.public_id) {
            await this.cloudinaryService.destroyImage(course.poster_url.public_id);
        }

        // Remove the Course from the database
        await this.courseRepository.remove(course);

        return { message: 'Course deleted successfully' };
    }
}