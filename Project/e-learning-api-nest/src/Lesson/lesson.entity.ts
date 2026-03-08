import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { Document } from '../Document/document.entity';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { Section } from 'src/Section/section.entity';
import { Video } from 'src/Video/video.entity';

@Entity({ name: 'lessons' })
export class Lesson {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', nullable: false })
  title: string;

  // ✅ Add relation to Video
  @OneToMany(() => Video, (video) => video.lesson, {
    cascade: true,
  })
  videos: Video[];

  @OneToMany(() => Document, (document) => document.lesson, {
    cascade: false,
  })
  documents: Document[];

  @ManyToOne(() => Section, (section) => section.lessons)
  section: Section;

  @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}
