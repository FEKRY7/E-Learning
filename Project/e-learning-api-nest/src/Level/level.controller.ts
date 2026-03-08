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
import { LevelService } from './level.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CreateLevelDto } from './dtos/create-level.dto';
import { UpdateLevelDto } from './dtos/update-list.dto';
import { JWTPayloadType } from 'src/untils/types';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';

@Controller('/api/level')
export class LevelController {
  constructor(private readonly levelService: LevelService) {}

    // GET: /api/level
    @Get()
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getAlllevel() {
        return this.levelService.GetAllLevel();
    }

    // GET: /api/levels/:id
    @Get(':id')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getlevelById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTPayloadType,
    ) {
      return this.levelService.findLevelWithRelations(id, payload.id);
    }

    // POST: /api/level
    @Post()
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    @UseInterceptors(
        FileFieldsInterceptor([{ name: 'poster_url', maxCount: 1 }])
    )
    async createlevel(
        @Body() createLevelDto: CreateLevelDto,
        @UploadedFiles() files: { poster_url?: Express.Multer.File[] }
    ) {
        const posterUrl = files.poster_url?.[0];
        return this.levelService.CreateLevel(createLevelDto, posterUrl);
    }

    // PUT: /api/level/:id
    @Put(':id')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    @UseInterceptors(
        FileFieldsInterceptor([{ name: 'poster_url', maxCount: 1 }])
    )
    async updatelevel(
        @Param('id') id: number,
        @Body() updateLevelDto: UpdateLevelDto,
        @UploadedFiles() files?: { poster_url?: Express.Multer.File[] },
    ) {
        const safeFiles = files || {};
        const posterUrl = safeFiles.poster_url?.[0];
        return this.levelService.UpdateLevel(id, updateLevelDto, posterUrl);
    }

    // DELETE: /api/level/:id
    @Delete(':id')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async deleteList(
        @Param('id') id: number,
    ) {
        return this.levelService.deleteLevel(id);
    }
}


