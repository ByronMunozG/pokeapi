import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

@Injectable()
export class PokemonService {
  private readonly logger = new Logger(PokemonService.name);

  constructor(private readonly http: HttpService) {}

  async findAll(limit = 20, offset = 0) {
    this.logger.log(`Fetching Pokémon list — limit:${limit} offset:${offset}`);
    const { data } = await firstValueFrom(
      this.http.get(`${POKEAPI_BASE}/pokemon`, { params: { limit, offset } }),
    );
    return data;
  }

  async findOne(id: string | number) {
    this.logger.log(`Fetching Pokémon: ${id}`);
    try {
      const { data } = await firstValueFrom(
        this.http.get(`${POKEAPI_BASE}/pokemon/${id}`),
      );
      return data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        throw new NotFoundException(`Pokémon "${id}" not found`);
      }
      throw err;
    }
  }
}
