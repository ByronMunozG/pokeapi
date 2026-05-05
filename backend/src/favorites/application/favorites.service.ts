import { Injectable, Logger, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import {
  FAVORITES_REPOSITORY,
  IFavoritesRepository,
} from '../domain/ports/favorites.repository.port';
import { WebsocketGateway } from '../../websocket/websocket.gateway';
import { CreateFavoriteDto } from '../dto/create-favorite.dto';
import { UpdateFavoriteDto } from '../dto/update-favorite.dto';
import { Favorite } from '../domain/favorite';

@Injectable()
export class FavoritesService {
  private readonly logger = new Logger(FavoritesService.name);

  constructor(
    @Inject(FAVORITES_REPOSITORY)
    private readonly repo: IFavoritesRepository,
    private readonly gateway: WebsocketGateway,
  ) {}

  async findAll(): Promise<Favorite[]> {
    return this.repo.findAll();
  }

  async findOne(id: number): Promise<Favorite> {
    const favorite = await this.repo.findOne(id);
    if (!favorite) throw new NotFoundException(`Favorite #${id} not found`);
    return favorite;
  }

  async create(dto: CreateFavoriteDto): Promise<Favorite> {
    try {
      const saved = await this.repo.create(dto);
      this.gateway.emitFavoriteAdded(saved);
      return saved;
    } catch (err: any) {
      if (err?.message?.includes('UNIQUE')) {
        throw new ConflictException(`Pokémon #${dto.pokemonId} is already in favorites`);
      }
      throw err;
    }
  }

  async update(id: number, dto: UpdateFavoriteDto): Promise<Favorite> {
    await this.findOne(id);
    const updated = await this.repo.update(id, dto);
    this.gateway.emitFavoriteUpdated(updated);
    return updated;
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.repo.delete(id);
    this.gateway.emitFavoriteRemoved({ id });
  }
}
