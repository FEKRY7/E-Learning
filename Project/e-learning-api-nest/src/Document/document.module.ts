import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';
import { DocumentController } from './document.controller';
import { DocumentService } from './document.service';
import { Lesson } from 'src/Lesson/lesson.entity';
import { Document } from 'src/Document/document.entity';

@Module({
  controllers: [DocumentController],
  providers: [DocumentService],
  exports: [DocumentService],
  imports: [
    TypeOrmModule.forFeature([Document,Lesson]),
    forwardRef(() => UsersModule),
    JwtModule,
    CloudinaryModule,
  ],
})
export class DocumentsModule {}