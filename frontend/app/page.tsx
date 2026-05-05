'use client';

import { Suspense } from 'react';
import Pagination from '@/components/Pagination';
import PokemonGrid from '@/components/PokemonGrid';
import PokedexSkeleton from '@/components/PokedexSkeleton';
import { usePokemonList } from '@/hooks/use-pokemon';
import { useToggleFavorite } from '@/hooks/use-favorites';
import { usePagination } from '@/hooks/use-pagination';

// useSearchParams (inside usePagination) requires a Suspense boundary
export default function Page() {
  return (
    <Suspense fallback={<PokedexSkeleton />}>
      <HomePage />
    </Suspense>
  );
}

function HomePage() {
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
        <PokemonGrid
          pokemon={data?.results ?? []}
          isLoading={isLoading}
          limit={limit}
          favoritesMap={favoritesMap}
          isToggling={isToggling}
          onToggle={toggle}
        />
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
