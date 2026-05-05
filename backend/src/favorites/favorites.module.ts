import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FavoritesController } from './favorites.controller';
import { FavoritesService } from './application/favorites.service';
import { FavoriteOrmEntity } from './infrastructure/persistence/favorite.orm-entity';
import { FavoritesTypeOrmRepository } from './infrastructure/persistence/favorites.typeorm.repository';
import { FAVORITES_REPOSITORY } from './domain/ports/favorites.repository.port';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [TypeOrmModule.forFeature([FavoriteOrmEntity]), WebsocketModule],
  controllers: [FavoritesController],
  providers: [
    FavoritesService,
    { provide: FAVORITES_REPOSITORY, useClass: FavoritesTypeOrmRepository },
  ],
})
export class FavoritesModule {}
