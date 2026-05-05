import PokeballPlaceholder from "./PokeballPlaceholder";

export default function SkeletonCard() {
  return (
    <div className="relative bg-card border border-card-border rounded-xl p-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="w-8 h-4 bg-secondary rounded" />
        <div className="w-5 h-5 bg-secondary rounded-full" />
      </div>
      <div className="h-20 w-full my-2 flex items-center justify-center">
        <PokeballPlaceholder />
      </div>
      <div className="h-5 bg-secondary rounded w-20 mx-auto" />
    </div>
  );
}
