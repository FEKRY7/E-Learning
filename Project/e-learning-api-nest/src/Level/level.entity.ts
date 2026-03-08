import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { CURRENT_TIMESTAMP } from 'src/untils/constants';
import { Category } from 'src/Category/category.entity';

@Entity({ name: 'levels' })
export class Level {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 50, nullable: false })
    name: string;

    @Column({ type: 'varchar', length: 50, nullable: false })
    description: string;

    @Column({
        type: 'json',
        nullable: true,
        default: { secure_url: '', public_id: '' },
    })
    poster_url: { secure_url: string; public_id: string };

    @OneToMany(() => Category, (category) => category.level)
    categories: Category[];

    @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
    createdAt: Date;

    @UpdateDateColumn({
        type: 'timestamp',
        default: () => CURRENT_TIMESTAMP,
        onUpdate: CURRENT_TIMESTAMP,
    })
    updatedAt: Date;
}
