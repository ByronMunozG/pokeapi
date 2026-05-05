'use client';

import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { getPokemon, getPokemonById, getPokemonSpecies, getEvolutionChainByUrl } from '@/lib/api';

export function usePokemonList(limit: number, offset: number) {
  const query = useQuery({
    queryKey: ['pokemon', offset],
    queryFn: () => getPokemon(limit, offset),
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    totalPages: query.data ? Math.ceil(query.data.count / limit) : 0,
  };
}

export type EvolutionDetail = {
  min_level: number | null;
  item: { name: string } | null;
  trigger: { name: string };
  min_happiness: number | null;
  time_of_day: string;
};

export type ChainLink = {
  species: { name: string; url: string };
  evolves_to: ChainLink[];
  evolution_details: EvolutionDetail[];
};

export type EvolutionChainData = { chain: ChainLink };

export type PokemonDetail = {
  id: number;
  name: string;
  sprites: {
    front_default: string;
    front_shiny?: string;
    other?: {
      'official-artwork'?: {
        front_default?: string;
        front_shiny?: string;
      };
    };
  };
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  abilities: { ability: { name: string }; is_hidden: boolean }[];
  height: number;
  weight: number;
};

export type PokemonSpecies = {
  genera: { genus: string; language: { name: string } }[];
  flavor_text_entries: { flavor_text: string; language: { name: string }; version: { name: string } }[];
  evolution_chain: { url: string };
  gender_rate: number;
  is_legendary: boolean;
  is_mythical: boolean;
};

export function usePokemonDetail(id: string) {
  const pokemonQuery = useQuery<PokemonDetail>({
    queryKey: ['pokemon-detail', id],
    queryFn: () => getPokemonById(id),
  });

  const speciesQuery = useQuery<PokemonSpecies>({
    queryKey: ['pokemon-species', id],
    queryFn: () => getPokemonSpecies(id),
  });

  const evoUrl = speciesQuery.data?.evolution_chain.url;
  const evoChainQuery = useQuery<EvolutionChainData>({
    queryKey: ['evolution-chain', evoUrl],
    queryFn: () => getEvolutionChainByUrl(evoUrl!),
    enabled: !!evoUrl,
  });

  return {
    pokemon: pokemonQuery,
    species: speciesQuery,
    evolutionChain: evoChainQuery,
  };
}
