import {
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Section } from './section.entity';
import { Course } from 'src/Course/course.entity';
import { CreateSectionsDto } from './dtos/create-section.dto';
import { UpdateSectionsDto } from './dtos/update-section.dto';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class SectionsService {
    constructor(
        @InjectRepository(Section)
        private sectionRepository: Repository<Section>,
        @InjectRepository(Course)
        private courseRepository: Repository<Course>,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache,
    ) { }

    public async createSections(courseId: number, createSectionsDto: CreateSectionsDto) {
        const course = await this.courseRepository.findOne({ where: { id: courseId } });

        if (!course) throw new NotFoundException('Course not found');

        const section = this.sectionRepository.create({
            title: createSectionsDto.title,
            course,
        });

        const saved = await this.sectionRepository.save(section);

        // Clear cache
        await this.cacheManager.del(`sections:course:${courseId}`);

        return { message: 'Section created successfully', saved };
    }

    public async getAll(): Promise<Section[]> {
        const cached = await this.cacheManager.get<Section[]>('sections:all');

        if (cached) return cached;

        const data = await this.sectionRepository.find({
            relations: [
                'course',
                'lessons',
                'lessons.videos',
                'lessons.documents',
            ],
            order: { createdAt: 'ASC' },
        });

        await this.cacheManager.set('sections:all', data, 3600);

        return data;
    }


    public async getById(id: number): Promise<Section> {
        const cacheKey = `sections:${id}`;

        const cached = await this.cacheManager.get<Section>(cacheKey);

        if (cached) return cached;

        const section = await this.sectionRepository.findOne({
            where: { id },
            relations: [
                'course',
                'lessons',
                'lessons.videos',
                'lessons.documents',
            ],
        });


        if (!section) throw new NotFoundException('Section not found');

        await this.cacheManager.set(cacheKey, section, 3600);

        return section;
    }



    public async updateSections(
        id: number,
        courseId: number,
        updateSectionsDto: UpdateSectionsDto,
    ) {

        const section = await this.getById(id);

        if (courseId) {
            const course = await this.courseRepository.findOne({ where: { id: courseId } });
            if (!course) throw new NotFoundException('Course not found');
            section.course = course;
        }

        if (updateSectionsDto.title) section.title = updateSectionsDto.title;

        const updated = await this.sectionRepository.save(section);


        await this.cacheManager.del('sections:all');
        await this.cacheManager.del(`sections:${id}`);

        return { message: 'Section updated successfully', updated };
    }

    public async deleteSections(id: number) {

        const Sections = await this.getById(id);

        await this.sectionRepository.remove(Sections);

        await this.cacheManager.del('sections:all');
        await this.cacheManager.del(`sections:${id}`);

        return { message: 'Section deleted successfully' };
    }
}
