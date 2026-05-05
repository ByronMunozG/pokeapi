import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

export type PokemonListItem = {
  name: string;
  url: string;
};

export type PokemonListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonListItem[];
};

export type Favorite = {
  id: number;
  pokemonId: number;
  name: string;
  note: string | null;
  createdAt: string;
  updatedAt: string;
};

export const getPokemon = (limit = 20, offset = 0) =>
  api.get<PokemonListResponse>('/pokemon', { params: { limit, offset } }).then((r) => r.data);

export const getPokemonById = (id: string | number) =>
  api.get(`/pokemon/${id}`).then((r) => r.data);

export const getFavorites = () =>
  api.get<Favorite[]>('/favorites').then((r) => r.data);

export const addFavorite = (body: { pokemonId: number; name: string; note?: string }) =>
  api.post<Favorite>('/favorites', body).then((r) => r.data);

export const updateFavorite = (id: number, body: { note?: string }) =>
  api.patch<Favorite>(`/favorites/${id}`, body).then((r) => r.data);

export const removeFavorite = (id: number) =>
  api.delete(`/favorites/${id}`);

const POKEAPI = 'https://pokeapi.co/api/v2';

export const getPokemonSpecies = (id: string | number) =>
  axios.get(`${POKEAPI}/pokemon-species/${id}`).then((r) => r.data);

export const getEvolutionChainByUrl = (url: string) =>
  axios.get(url).then((r) => r.data);
