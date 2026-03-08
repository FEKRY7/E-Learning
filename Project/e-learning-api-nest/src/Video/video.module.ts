import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { VideoController } from './video.controller';
import { VideoService } from './video.service';
import { Video } from './video.entity';
import { Lesson } from 'src/Lesson/lesson.entity';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';

@Module({
  controllers: [VideoController],
  providers: [VideoService],
  exports: [VideoService],
  imports: [
    TypeOrmModule.forFeature([Video,Lesson]),
    forwardRef(() => UsersModule),
    JwtModule,
    CloudinaryModule,
  ],
})
export class VideosModule {}