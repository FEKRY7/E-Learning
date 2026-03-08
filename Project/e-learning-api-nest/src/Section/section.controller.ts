import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { SectionsService } from './section.service';
import { CreateSectionsDto } from './dtos/create-section.dto';
import { UpdateSectionsDto } from './dtos/update-section.dto';

@Controller('/api/sections')
export class SectionsController {
  constructor(private readonly sectionsService: SectionsService) {}


  // GET: /api/sections
  @Get()
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async getAllSectionss() {
    return this.sectionsService.getAll();
  }

  // GET: /api/sections/:id
  @Get(':id')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async getSectionsById(
    @Param('id') id: number,
  ) {
    return this.sectionsService.getById(id);
  }

  // POST: /api/Sections/:courseId
  @Post('/:courseId')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async createSections(
    @Body() createSectionsDto: CreateSectionsDto,
    @Param('courseId') courseId: number,
  ) {
    return this.sectionsService.createSections(courseId,createSectionsDto);
  }
 
  // PUT: /api/Sections/:id/:courseId
  @Put('/:id/:courseId')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async updateSections(
      @Param('id') id: number,
      @Param('courseId') courseId: number,
      @Body() updateSectionsDto: UpdateSectionsDto,
  ) {
    return this.sectionsService.updateSections(id, courseId, updateSectionsDto);
  }

  // DELETE: /api/Sections/:id
  @Delete(':id')
  @Roles(UserType.USER)
  @UseGuards(AuthRolesGuard)
  async deleteSections(
    @Param('id') id: number,
  ) {
    return this.sectionsService.deleteSections(id);
  }
 }
