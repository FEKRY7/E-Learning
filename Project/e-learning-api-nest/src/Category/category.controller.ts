import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { UpdateCategoryDto } from './dtos/update-category.dto';
import { Category } from './category.entity';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { UserType } from 'src/untils/enums';

@Controller('/api/category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  // POST: /api/category/:levelId
  @Post(':levelId')
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async createCategory(
    @Param('levelId', ParseIntPipe) levelId: number,
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<Category> {
    return this.categoryService.create(createCategoryDto, levelId);
  }

  // PATCH: /api/category/:id
  @Patch(':id')
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    return this.categoryService.updateCategory(id, updateCategoryDto);
  }

  // GET: /api/category
  @Get()
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async getAllCategories(): Promise<Category[]> {
    return this.categoryService.getAllCategories();
  }

  // GET: /api/category/:id
  @Get(':id')
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async getCategoryById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Category> {
    return this.categoryService.getCategoryById(id);
  }

  // DELETE: /api/category/:id
  @Delete(':id')
  @Roles(UserType.ADMIN)
  @UseGuards(AuthRolesGuard)
  async deleteCategory(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    return this.categoryService.deleteCategory(id);
  }
}
