import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JWTPayloadType } from 'src/untils/types';
import { Video } from './video.entity';
import { CreateVideoDto } from './dtos/create-video.dto';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { Lesson } from 'src/Lesson/lesson.entity';
import { UpdateVideoDto } from './dtos/update-video.dto';

@Injectable()
export class VideoService {
    constructor(
        @InjectRepository(Video)
        private readonly videoRepository: Repository<Video>,
        @InjectRepository(Lesson)
        private readonly lessonRepository: Repository<Lesson>,
        private readonly cloudinaryService: CloudinaryService,
    ) { }


    public async GetAllVideoOnBorad() {
        const AllVideo = await this.videoRepository.find({})
        return { message: 'Done', AllVideo };
    }

    public async getVideo(id: number, userId: number): Promise<Video> {
        const video = await this.videoRepository
            .createQueryBuilder('video')
            .leftJoinAndSelect('video.lesson', 'lesson')
            .leftJoinAndSelect('lesson.section', 'section')
            .leftJoinAndSelect('section.course', 'course')
            .leftJoinAndSelect(
                'course.enrollments',
                'enrollment',
                'enrollment.userId = :userId',
                { userId },
            )
            .where('video.id = :id', { id })
            .orderBy({
                'section.createdAt': 'ASC',
                'lesson.createdAt': 'ASC',
            })
            .getOne();

        if (!video) {
            throw new NotFoundException(`Video with ID ${id} not found`);
        }

        return video;
    }

    public async CreateVideo(
        videoFiles: Express.Multer.File[],
        lessonId: number,
    ) {
        // 1️⃣ Check lesson exists
        const findLesson = await this.lessonRepository.findOne({ where: { id: lessonId } });
        if (!findLesson) {
            throw new NotFoundException(`Lesson with id ${lessonId} not found`);
        }

        // 2️⃣ Upload all videos to Cloudinary
        const uploadResults = await this.cloudinaryService.uploadVideo(videoFiles, 'video');

        // 3️⃣ Create video entities using Cloudinary metadata
        const videos = uploadResults.map((result) =>
            this.videoRepository.create({
                video_url: {
                    secure_url: result.secure_url,
                    public_id: result.public_id,
                },
                duration: `${Math.round(result.duration)} sec`,
                resolution: `${result.width}x${result.height}`,
                file_size: `${(result.bytes / (1024 * 1024)).toFixed(2)} MB`,
                lesson: findLesson,
            }),
        );

        // 4️⃣ Save all videos in one go
        const savedVideos = await this.videoRepository.save(videos);

        return { message: 'Video created successfully', savedVideos };
    }

    public async updateVideo(
        id: number,
        updateVideoDto: UpdateVideoDto, // can reuse same DTO
        newVideoFile?: Express.Multer.File[], // optional new video file
    ) {
        // 1️⃣ Find existing video
        const existingVideo = await this.videoRepository.findOne({
            where: { id },
            relations: ['lesson'],
        });

        if (!existingVideo) {
            throw new NotFoundException(`Video with id ${id} not found`);
        }

        // 2️⃣ Prepare new data object
        let updatedData: Partial<Video> = { ...updateVideoDto };

        // 3️⃣ If a new video file is provided → upload it
        if (newVideoFile && newVideoFile.length > 0) {
            // Optional: delete the old video from Cloudinary
            if (existingVideo.video_url && existingVideo.video_url.public_id) {
                await this.cloudinaryService.destroyImage(existingVideo.video_url.public_id);
            }

            const uploadResults = await this.cloudinaryService.uploadVideo(newVideoFile, 'video');
            const upload = uploadResults[0]; // assuming only one file uploaded

            updatedData.video_url = {
                secure_url: upload.secure_url,
                public_id: upload.public_id,
            };
            updatedData.duration = `${Math.round(upload.duration)} sec`;
            updatedData.resolution = `${upload.width}x${upload.height}`;
            updatedData.file_size = `${(upload.bytes / (1024 * 1024)).toFixed(2)} MB`;
        }

        // 4️⃣ Merge and save
        const updatedVideo = this.videoRepository.merge(existingVideo, updatedData);
        const saveVideo = await this.videoRepository.save(updatedVideo);
        return { message: 'Video updated successfully', saveVideo };
    }


    public async deleteVideo(id: number) {
        // 1️⃣ Find existing video
        const existingVideo = await this.videoRepository.findOne({
            where: { id },
            relations: ['lesson'],
        });

        if (!existingVideo) {
            throw new NotFoundException('Video not found');
        }

        if (existingVideo.video_url) {
            const videos = Array.isArray(existingVideo.video_url)
                ? existingVideo.video_url
                : [existingVideo.video_url];

            await Promise.all(
                videos.map(async (video: any) => {
                    if (video.public_id) {
                        await this.cloudinaryService.deleteFile(video.public_id);
                    }
                }),
            );
        }

        // 3️⃣ Remove from database
        await this.videoRepository.remove(existingVideo);

        return { message: 'Video deleted successfully' };
    }

}

