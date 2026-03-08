import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, Index } from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { Level } from 'src/Level/level.entity';
import { Course } from 'src/Course/course.entity';

@Entity({ name: 'categories' })
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 120 })
  slug: string;

  @ManyToOne(() => Level, (level) => level.categories, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  level: Level;

  @OneToMany(() => Course, (course) => course.category)
  courses: Course[];

  @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
  createdAt: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => CURRENT_TIMESTAMP,
    onUpdate: CURRENT_TIMESTAMP,
  })
  updatedAt: Date;
}
