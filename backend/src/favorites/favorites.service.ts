import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './favorites.entity';
import { WebsocketGateway } from '../websocket/websocket.gateway';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { UpdateFavoriteDto } from './dto/update-favorite.dto';

@Injectable()
export class FavoritesService {
  private readonly logger = new Logger(FavoritesService.name);

  constructor(
    @InjectRepository(Favorite)
    private readonly repo: Repository<Favorite>,
    private readonly gateway: WebsocketGateway,
  ) {}

  async findAll(): Promise<Favorite[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number): Promise<Favorite> {
    const favorite = await this.repo.findOne({ where: { id } });
    if (!favorite) throw new NotFoundException(`Favorite #${id} not found`);
    return favorite;
  }

  async create(dto: CreateFavoriteDto): Promise<Favorite> {
    const entity = this.repo.create(dto);
    const saved = await this.repo.save(entity);
    this.gateway.emitFavoriteAdded(saved);
    return saved;
  }

  async update(id: number, dto: UpdateFavoriteDto): Promise<Favorite> {
    await this.findOne(id);
    await this.repo.update(id, dto);
    const updated = await this.findOne(id);
    this.gateway.emitFavoriteUpdated(updated);
    return updated;
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.repo.delete(id);
    this.gateway.emitFavoriteRemoved({ id });
  }
}
