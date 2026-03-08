import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { VideoService } from './video.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { UpdateVideoDto } from './dtos/update-video.dto';
import { JWTPayloadType } from 'src/untils/types';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';

@Controller('/api/video')
export class VideoController {
  constructor(private readonly videoService: VideoService) { }

  // GET: /api/video
  @Get()
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async getAllVideo() {
    return this.videoService.GetAllVideoOnBorad();
  }

  // GET: /api/videos/:id?userId=5
  @Get(':id')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async getvideoById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTPayloadType,
  ) {
    return this.videoService.getVideo(id, payload.id);
  }


  // POST: /api/video/:lessonId
  @Post(':lessonId')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'video_files', maxCount: 1 }])
  )
  async createVideo(
    @UploadedFiles() files: { video_files?: Express.Multer.File[] },
    @Param('lessonId') lessonId: number,
  ) {
    const videoFiles = files.video_files;
    return this.videoService.CreateVideo(videoFiles, lessonId);
  }

  // PUT: /api/video/:id
  @Put(':id')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'video_files', maxCount: 1 }])
  )
  async updatevideo(
    @Param('id') id: number,
    @Body() updateVideoDto: UpdateVideoDto,
    @UploadedFiles() files?: { video_files?: Express.Multer.File[] },
  ) {
    const safeFiles = files || {};
    const newVideoFile = safeFiles.video_files;
    return this.videoService.updateVideo(id, updateVideoDto, newVideoFile);
  }

  // DELETE: /api/video/:id
  @Delete(':id')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async deleteList(
    @Param('id') id: number,
  ) {
    return this.videoService.deleteVideo(id);
  }
}
