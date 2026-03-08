import {
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    UploadedFiles,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { DocumentService } from './document.service';

@Controller('/api/document')
export class DocumentController {
    constructor(private readonly documentService: DocumentService) { }

    // GET: /api/Document
    @Get()
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getAllDocument() {
        return this.documentService.GetAllDocumentOnBorad();
    }

    // GET: /api/Documents/:id
    @Get(':id')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getDocumentById(
      @Param('id') id: number,
    ) {
      return this.documentService.getDocument(id);
    }


    // POST: /api/Document/:lessonId
    @Post(':lessonId')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    @UseInterceptors(
        FileFieldsInterceptor([{ name: 'file_url', maxCount: 1 }])
    )
    async createDocument(
        @UploadedFiles() files: { file_url?: Express.Multer.File[] },
        @Param('lessonId') lessonId: number,
    ) {
        const FileUrl = files.file_url?.[0];
        return this.documentService.CreateDocument(FileUrl,lessonId);
    }

    // PUT: /api/Document/:documentId/:lessonId
    @Put(':documentId/:lessonId')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    @UseInterceptors(
        FileFieldsInterceptor([{ name: 'file_url', maxCount: 1 }])
    )
    async updateDocument(
        @Param('documentId') documentId: number,
        @Param('lessonId') lessonId: number,
        @UploadedFiles() files?: { file_url?: Express.Multer.File[] },
    ) {
        const safeFiles = files || {};
        const FileUrl = safeFiles.file_url?.[0];
        return this.documentService.updateDocument(documentId,lessonId, FileUrl);
    }

    // DELETE: /api/Document/:id
    @Delete(':id')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async deleteDocument(
        @Param('id') id: number,
    ) {
        return this.documentService.deleteDocument(id);
    }
}
