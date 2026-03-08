import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { Section } from 'src/Section/section.entity';
import { Course } from 'src/Course/course.entity';
import { SectionsController } from './section.controller';
import { SectionsService } from './section.service';


@Module({
  controllers: [SectionsController],
  providers: [SectionsService],
  exports: [SectionsService],
  imports: [
    TypeOrmModule.forFeature([Section,Course]),
    UsersModule,
    JwtModule,
  ],
})
export class SectionssModule {}