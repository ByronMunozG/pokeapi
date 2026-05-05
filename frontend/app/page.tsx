'use client';

import PokemonCard from '@/components/PokemonCard';
import SkeletonCard from '@/components/SkeletonCard';
import Pagination from '@/components/Pagination';
import { usePokemonList } from '@/hooks/use-pokemon';
import { useToggleFavorite } from '@/hooks/use-favorites';
import { usePagination } from '@/hooks/use-pagination';
import { idFromUrl } from '@/lib/pokemon';

export default function HomePage() {
  const { limit, offset, currentPage, hasPrev, goToPrev, goToNext, goToPage } = usePagination();
  const { data, totalPages, isLoading, isError, error } = usePokemonList(limit, offset);
  const { favoritesMap, toggle, isToggling } = useToggleFavorite();

  return (
    <main className="flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 flex flex-col max-w-6xl mx-auto w-full px-4 py-3">
        {isError && (
          <div className="mb-2 p-3 bg-red-900/40 border border-red-700 text-red-300 rounded-xl text-sm shrink-0">
            Error: {(error as Error).message}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 content-start pr-2">
          {isLoading
            ? Array.from({ length: limit }).map((_, i) => <SkeletonCard key={i} />)
            : data?.results.map((pokemon) => {
                const id = idFromUrl(pokemon.url);
                return (
                  <PokemonCard
                    key={pokemon.name}
                    id={id}
                    name={pokemon.name}
                    isFav={favoritesMap.has(id)}
                    isToggling={isToggling(id)}
                    onToggle={(e) => toggle(e, id, pokemon.name)}
                  />
                );
              })}
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          hasPrev={hasPrev}
          hasNext={currentPage < totalPages}
          isLoading={isLoading}
          onPrev={goToPrev}
          onNext={goToNext}
          onPageSelect={goToPage}
        />
      </div>
    </main>
  );
}
