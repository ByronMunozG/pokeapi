import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('favorites')
export class FavoriteOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  pokemonId: number;

  @Column()
  name: string;

  @Column({ nullable: true, type: 'text' })
  note: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
