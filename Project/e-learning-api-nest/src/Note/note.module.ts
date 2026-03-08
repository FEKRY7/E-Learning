import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/Users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { Note } from './note.entity';
import { User } from 'src/Users/users.entity';
import { NoteController } from './note.controller';
import { NoteService } from './note.service';


@Module({
  controllers: [NoteController],
  providers: [NoteService],
  exports: [NoteService],
  imports: [
    TypeOrmModule.forFeature([Note,User]),
    forwardRef(() => UsersModule),
    JwtModule,
  ],
})
export class NotesModule {}