import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { Level } from './level.entity';
import { CreateLevelDto } from './dtos/create-level.dto';
import { UpdateLevelDto } from './dtos/update-list.dto';


@Injectable()
export class LevelService {
    constructor(
        @InjectRepository(Level)
        private readonly levelRepository: Repository<Level>,
        private readonly cloudinaryService: CloudinaryService,
    ) { }

    public async GetAllLevel() {
        const AllLevel = await this.levelRepository.find({})
        return { message: 'Done', AllLevel };
    }

    public async findLevelWithRelations(id: number, userId: number): Promise<Level> {
        return await this.levelRepository
            .createQueryBuilder('level')
            .leftJoinAndSelect('level.categories', 'category')
            .leftJoinAndSelect('category.courses', 'course')
            .leftJoinAndSelect(
                'course.enrollments',
                'enrollment',
                'enrollment.userId = :userId',
                { userId } 
            )
            .where('level.id = :id', { id })
            .getOne();
    }


    public async CreateLevel(
        createLevelDto: CreateLevelDto,
        posterUrl: Express.Multer.File,
    ) {
        if (!posterUrl) {
            throw new BadRequestException('Poster file is required');
        }
        const { name, description } = createLevelDto;

        // Upload poster to Cloudinary
        const uploadResult =
            await this.cloudinaryService.uploadPosterImage(posterUrl);

        // Create a new Level
        const newLevel = this.levelRepository.create({
            name,
            description,
            poster_url: {
                secure_url: uploadResult.secure_url,
                public_id: uploadResult.public_id,
            },
        });

        // Save Level to the database
        const Level = await this.levelRepository.save(newLevel);


        return { message: 'Level created successfully', Level };
    }

    public async UpdateLevel(
        id: number,
        updateLevelDto: UpdateLevelDto,
        posterUrl?: Express.Multer.File,
    ) {
        const { name, description } = updateLevelDto;

        // Retrieve the Level to be updated
        const existingLevel = await this.levelRepository.findOneBy({ id });
        if (!existingLevel) {
            throw new BadRequestException('Level not found');
        }

        // Upload the new Level to Cloudinary (if provided)
        let updatedposterUrl = existingLevel.poster_url;
        if (posterUrl) {
            const uploadResult =
                await this.cloudinaryService.uploadPosterImage(posterUrl);

            // Delete the existing posterUrl from Cloudinary if present
            if (existingLevel.poster_url?.public_id) {
                await this.cloudinaryService.destroyImage(
                    existingLevel.poster_url.public_id,
                );
            }

            updatedposterUrl = {
                secure_url: uploadResult.secure_url,
                public_id: uploadResult.public_id,
            };
        }

        // Update the Level fields
        existingLevel.name = name || existingLevel.name;
        existingLevel.description = description || existingLevel.description;
        existingLevel.poster_url = updatedposterUrl;
        existingLevel.updatedAt = new Date();

        // Save the updated Level
        const updatedLevel =
            await this.levelRepository.save(existingLevel);

        return { message: 'Level updated successfully', updatedLevel };
    }

    public async deleteLevel(id: number) {

        // Retrieve the Level
        const Level = await this.levelRepository.findOneBy({ id });

        if (!Level) {
            throw new NotFoundException('Level not found');
        }

        // Delete the Level poster from Cloudinary if it exists
        if (Level.poster_url?.public_id) {
            await this.cloudinaryService.destroyImage(Level.poster_url.public_id);
        }

        // Remove the Level from the database
        await this.levelRepository.remove(Level);

        return { message: 'Level deleted successfully' };
    }
}