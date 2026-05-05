import { Favorite } from '../favorite';

export const FAVORITES_REPOSITORY = 'FAVORITES_REPOSITORY';

export interface CreateFavoriteData {
  pokemonId: number;
  name: string;
  note?: string | null;
}

export interface UpdateFavoriteData {
  note?: string | null;
}

export interface IFavoritesRepository {
  findAll(): Promise<Favorite[]>;
  findOne(id: number): Promise<Favorite | null>;
  create(data: CreateFavoriteData): Promise<Favorite>;
  update(id: number, data: UpdateFavoriteData): Promise<Favorite>;
  delete(id: number): Promise<void>;
}
