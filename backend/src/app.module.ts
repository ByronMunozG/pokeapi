import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FavoritesModule } from './favorites/favorites.module';
import { PokemonModule } from './pokemon/pokemon.module';
import { WebsocketModule } from './websocket/websocket.module';
import { FavoriteOrmEntity } from './favorites/infrastructure/persistence/favorite.orm-entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: process.env.DB_PATH ?? 'data/pokeapi.sqlite',
      entities: [FavoriteOrmEntity],
      synchronize: true,
      logging: false,
    }),
    FavoritesModule,
    PokemonModule,
    WebsocketModule,
  ],
})
export class AppModule {}
