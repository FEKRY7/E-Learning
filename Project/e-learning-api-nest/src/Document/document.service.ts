import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CloudinaryService } from 'src/Cloudinary/cloudinary.service';
import { Lesson } from 'src/Lesson/lesson.entity';
import { Document } from 'src/Document/document.entity';

@Injectable()
export class DocumentService {
    constructor(
        @InjectRepository(Document)
        private readonly documentRepository: Repository<Document>,
        @InjectRepository(Lesson)
        private readonly lessonRepository: Repository<Lesson>,
        private readonly cloudinaryService: CloudinaryService,
    ) { }

    public async GetAllDocumentOnBorad() {
        const AllDocument = await this.documentRepository.find({})
        return { message: 'Done', AllDocument };
    }

    public async getDocument(id: number) {
        const document = await this.documentRepository.findOne({ where: { id } });

        if (!document) {
            throw new NotFoundException(`Document with ID ${id} not found`);
        }

        return document;
    }


    public async CreateDocument(
        FileUrl: Express.Multer.File,
        lessonId: number,
    ) {
        if (!FileUrl) {
            throw new BadRequestException('Poster file is required');
        }

        const findLesson = await this.lessonRepository.findOne({
            where: { id: lessonId },
        });

        if (!findLesson) {
            throw new NotFoundException(`Lesson with id ${lessonId} not found`);
        }

        const uploadResult = await this.cloudinaryService.uploadPosterImage(FileUrl);

        const file_name = `${uploadResult.original_filename}.${uploadResult.format}`;
        const file_size = (uploadResult.bytes / (1024 * 1024)).toFixed(2) + ' MB';

        const document = await this.documentRepository.save({
            file_url: {
                secure_url: uploadResult.secure_url,
                public_id: uploadResult.public_id,
            },
            file_name,
            file_size,
            lesson: findLesson,
        });

        return { message: 'Document created successfully', document };
    }



    public async updateDocument(
        documentId: number,
        lessonId?: number,
        FileUrl?: Express.Multer.File,
    ) {

        const document = await this.documentRepository.findOne({
            where: { id: documentId },
            relations: ['lesson'],
        });

        if (!document) {
            throw new NotFoundException(`Document with id ${documentId} not found`);
        }


        if (lessonId) {
            const findLesson = await this.lessonRepository.findOne({
                where: { id: lessonId },
            });

            if (!findLesson) {
                throw new NotFoundException(`Lesson with id ${lessonId} not found`);
            }

            document.lesson = findLesson;
        }


        if (FileUrl) {

            if (document.file_url?.public_id) {
                await this.cloudinaryService.deleteFile(document.file_url.public_id);
            }


            const uploadResult = await this.cloudinaryService.uploadPosterImage(FileUrl);

            document.file_url = {
                secure_url: uploadResult.secure_url,
                public_id: uploadResult.public_id,
            };

            document.file_name = `${uploadResult.original_filename}.${uploadResult.format}`;
            document.file_size = (uploadResult.bytes / (1024 * 1024)).toFixed(2) + ' MB';
        }


        const updatedDocument = await this.documentRepository.save(document);

        return { message: 'Document updated successfully', updatedDocument };
    }



    public async deleteDocument(id: number) {

        // Retrieve the Document
        const document = await this.documentRepository.findOneBy({ id });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        // Delete the Document poster from Cloudinary if it exists
        if (document.file_url?.public_id) {
            await this.cloudinaryService.destroyImage(document.file_url.public_id);
        }

        // Remove the Document from the database
        await this.documentRepository.remove(document);

        return { message: 'Document deleted successfully' };
    }
}
