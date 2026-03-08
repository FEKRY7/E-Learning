import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JWTPayloadType } from 'src/untils/types';
import { Note } from './note.entity';
import { CreateNoteDto } from './dtos/create-note.dto';
import { User } from 'src/Users/users.entity';
import { UpdateNoteDto } from './dtos/update-note.dto';

@Injectable()
export class NoteService {
    constructor(
        @InjectRepository(Note)
        private readonly noteRepository: Repository<Note>,
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) { }

    public async addNote(
        payload: JWTPayloadType,
        dto: CreateNoteDto,
    ): Promise<Note> {

        const user = await this.usersRepository.findOne({
            where: { id: payload.id },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const note = this.noteRepository.create({
            title: dto.title,
            content: dto.content,
            user,
        });

        return await this.noteRepository.save(note);
    }

    public async updateNote(
        payload: JWTPayloadType,
        noteId: number,
        dto: UpdateNoteDto,
    ): Promise<Note> {
        const note = await this.noteRepository.findOne({
            where: { id: noteId },
            relations: ['user'],
        });

        if (!note) {
            throw new NotFoundException('Note not found');
        }

        if (note.user.id !== payload.id) {
            throw new ForbiddenException('You cannot update this note');
        }

        Object.assign(note, dto);

        return await this.noteRepository.save(note);
    }

    public async getAllNotes(
        payload: JWTPayloadType,
        page = 1,
        limit = 10,
    ) {
        const [data, total] = await this.noteRepository.findAndCount({
            where: {
                user: { id: payload.id },
            },
            order: {
                createdAt: 'DESC',
            },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            total,
            page,
            limit,
            data,
        };
    }

    public async getNoteById(
        payload: JWTPayloadType,
        noteId: number,
    ): Promise<Note> {
        const note = await this.noteRepository.findOne({
            where: {
                id: noteId,
                user: { id: payload.id },
            },
        });

        if (!note) {
            throw new NotFoundException('Note not found');
        }

        return note;
    }

    public async deleteNote(
        payload: JWTPayloadType,
        noteId: number,
    ): Promise<{ message: string }> {
        const note = await this.noteRepository.findOne({
            where: { id: noteId },
            relations: ['user'],
        });

        if (!note) {
            throw new NotFoundException('Note not found');
        }

        if (note.user.id !== payload.id) {
            throw new ForbiddenException('You cannot delete this note');
        }

        await this.noteRepository.remove(note);

        return {
            message: 'Note deleted successfully',
        };
    }
}