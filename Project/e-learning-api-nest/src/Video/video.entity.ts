import {
  Column,
  CreateDateColumn,
  Entity,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  ManyToOne,
} from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { Lesson } from 'src/Lesson/lesson.entity';

@Entity({ name: 'videos' })
export class Video {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
        type: 'json',
        nullable: true,
        default: { secure_url: '', public_id: '' },
  })
  video_url: { secure_url: string; public_id: string };

  @Column({ type: 'varchar', nullable: false })
  duration: string;

  @Column({ type: 'varchar', nullable: false })
  resolution: string;

  @Column({ type: 'varchar', nullable: false })
  file_size: string;

  @ManyToOne(() => Lesson, (lesson) => lesson.videos, {
    onDelete: 'CASCADE',
  })
  lesson: Lesson;

  @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}
