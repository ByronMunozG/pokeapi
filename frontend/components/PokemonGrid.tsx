'use client';

import PokemonCard from './PokemonCard';
import SkeletonCard from './SkeletonCard';
import { idFromUrl } from '@/lib/pokemon';
import type { PokemonListItem } from '@/lib/api';

type Props = {
  pokemon: PokemonListItem[];
  isLoading: boolean;
  limit: number;
  favoritesMap: Map<number, number>;
  isToggling: (id: number) => boolean;
  onToggle: (e: React.MouseEvent, id: number, name: string) => void;
};

export default function PokemonGrid({
  pokemon,
  isLoading,
  limit,
  favoritesMap,
  isToggling,
  onToggle,
}: Props) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 content-start pr-2">
      {isLoading
        ? Array.from({ length: limit }).map((_, i) => <SkeletonCard key={i} />)
        : pokemon.map((p) => {
            const id = idFromUrl(p.url);
            return (
              <PokemonCard
                key={p.name}
                id={id}
                name={p.name}
                isFav={favoritesMap.has(id)}
                isToggling={isToggling(id)}
                onToggle={(e) => onToggle(e, id, p.name)}
              />
            );
          })}
    </div>
  );
}
