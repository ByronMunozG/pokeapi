import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { FavoritesService } from './application/favorites.service';
import { FAVORITES_REPOSITORY } from './domain/ports/favorites.repository.port';
import { WebsocketGateway } from '../websocket/websocket.gateway';

const mockRepo = {
  findAll: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockGateway = {
  emitFavoriteAdded: jest.fn(),
  emitFavoriteRemoved: jest.fn(),
  emitFavoriteUpdated: jest.fn(),
};

describe('FavoritesService', () => {
  let service: FavoritesService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        FavoritesService,
        { provide: FAVORITES_REPOSITORY, useValue: mockRepo },
        { provide: WebsocketGateway, useValue: mockGateway },
      ],
    }).compile();

    service = module.get(FavoritesService);
    jest.clearAllMocks();
  });

  it('create saves the favorite and emits the added event', async () => {
    const dto = { pokemonId: 25, name: 'pikachu' };
    const saved = { id: 1, ...dto, note: null, createdAt: new Date(), updatedAt: new Date() };

    mockRepo.create.mockResolvedValue(saved);

    const result = await service.create(dto);

    expect(result).toEqual(saved);
    expect(mockGateway.emitFavoriteAdded).toHaveBeenCalledWith(saved);
  });

  it('remove throws NotFoundException when the favorite does not exist', async () => {
    mockRepo.findOne.mockResolvedValue(null);

    await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    expect(mockRepo.delete).not.toHaveBeenCalled();
  });
});
