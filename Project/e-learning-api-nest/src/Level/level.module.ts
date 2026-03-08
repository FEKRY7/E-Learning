import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { CloudinaryModule } from 'src/Cloudinary/cloudinary.module';
import { LevelController } from './level.controller';
import { LevelService } from './level.service';
import { Level } from './level.entity';
import { UsersModule } from 'src/Users/users.module';


@Module({
  controllers: [LevelController],
  providers: [LevelService],
  exports: [LevelService],
  imports: [
    TypeOrmModule.forFeature([Level]),
    JwtModule,
    UsersModule,
    CloudinaryModule,
  ],
})
export class LevelsModule {}