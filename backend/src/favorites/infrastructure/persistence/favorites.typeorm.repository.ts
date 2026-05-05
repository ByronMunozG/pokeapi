import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FavoriteOrmEntity } from './favorite.orm-entity';
import {
  IFavoritesRepository,
  CreateFavoriteData,
  UpdateFavoriteData,
} from '../../domain/ports/favorites.repository.port';
import { Favorite } from '../../domain/favorite';

@Injectable()
export class FavoritesTypeOrmRepository implements IFavoritesRepository {
  constructor(
    @InjectRepository(FavoriteOrmEntity)
    private readonly repo: Repository<FavoriteOrmEntity>,
  ) {}

  async findAll(): Promise<Favorite[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number): Promise<Favorite | null> {
    return this.repo.findOne({ where: { id } });
  }

  async create(data: CreateFavoriteData): Promise<Favorite> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(id: number, data: UpdateFavoriteData): Promise<Favorite> {
    await this.repo.update(id, data);
    return this.repo.findOne({ where: { id } }) as Promise<Favorite>;
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
