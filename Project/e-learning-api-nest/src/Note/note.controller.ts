import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
    Query,
    UseGuards,
} from '@nestjs/common';
import { CurrentUser } from 'src/Users/decorators/current-user.decorator';
import { JWTPayloadType } from 'src/untils/types';
import { UserType } from 'src/untils/enums';
import { AuthRolesGuard } from 'src/guards/auth.roles.guard';
import { Roles } from 'src/Users/decorators/user-role.decorator';
import { NoteService } from './note.service';
import { CreateNoteDto } from './dtos/create-note.dto';
import { UpdateNoteDto } from './dtos/update-note.dto';

@Controller('/api/note')
export class NoteController {
    constructor(private readonly noteService: NoteService) { }

    // GET: /api/note/:noteId
    @Get(':noteId')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async AddEnrollment(
        @CurrentUser() payload: JWTPayloadType,
        @Param('noteId', ParseIntPipe) noteId: number,
    ) {
        return this.noteService.getNoteById(payload, noteId);
    }

    // GET: /api/note/?page=2&limit=10
    @Get()
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async getAllNotes(
        @CurrentUser() payload: JWTPayloadType,
        @Query('page', new ParseIntPipe()) page = 1,
        @Query('limit', new ParseIntPipe()) limit = 10,
    ) {

        return await this.noteService.getAllNotes(payload, page, limit);
    }

    // POST: /api/note
    @Post()
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async AddNote(
        @CurrentUser() payload: JWTPayloadType,
        @Body() dto: CreateNoteDto,
    ) {
        return this.noteService.addNote(payload, dto);
    }

    // PUT: /api/note/:noteId
    @Put(':noteId')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async updateNote(
        @CurrentUser() payload: JWTPayloadType,
        @Param('noteId', ParseIntPipe) noteId: number,
        @Body() dto: UpdateNoteDto,
    ) {
        return this.noteService.updateNote(payload, noteId, dto);
    }

    // DELETE: /api/note/:noteId
    @Delete(':noteId')
    @Roles(UserType.USER)
    @UseGuards(AuthRolesGuard)
    async DeleteNote(
        @CurrentUser() payload: JWTPayloadType,
        @Param('noteId', ParseIntPipe) noteId: number,
    ) {
        return this.noteService.deleteNote(payload, noteId);
    }

}
