import SkeletonCard from './SkeletonCard';

export default function PokedexSkeleton() {
  return (
    <main className="flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 flex flex-col max-w-6xl mx-auto w-full px-4 py-3">
        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 content-start pr-2">
          {Array.from({ length: 20 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
