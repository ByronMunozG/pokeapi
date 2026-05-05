"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { spriteUrl } from "@/lib/pokemon";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import PokeballPlaceholder from "./PokeballPlaceholder";

type Props = {
  id: number;
  name: string;
  isFav: boolean;
  isToggling: boolean;
  onToggle: (e: React.MouseEvent) => void;
};

export default function PokemonCard({
  id,
  name,
  isFav,
  isToggling,
  onToggle,
}: Props) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/pokemon/${id}`}
      className="group block bg-card border border-card-border rounded-xl p-4
                 hover:bg-card-hover hover:border-accent transition-all duration-200
                 hover:shadow-[0_0_20px_rgba(34,211,238,0.15)]"
    >
      <div className="flex items-center justify-between">
        <span className="text-text-muted text-xs font-mono">
          #{String(id).padStart(3, "0")}
        </span>
        <div className="relative group/star">
          <button
            onClick={onToggle}
            disabled={isToggling}
            aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
          >
            <Star
              className={cn(
                "w-5 h-5 transition-colors",
                isFav
                  ? "text-star-active fill-star-active"
                  : "text-star hover:text-star-hover",
              )}
            />
          </button>
          <div className="pointer-events-none absolute bottom-full right-0 mb-1.5 rounded-md bg-secondary px-2 py-1 text-xs text-text whitespace-nowrap opacity-0 group-hover/star:opacity-100 transition-opacity">
            {isFav ? "Remove from favorites" : "Add to favorites"}
          </div>
        </div>
      </div>

      <div className="relative h-20 w-full my-2">
        {imgError ? (
          <div className="h-full w-full flex items-center justify-center">
            <PokeballPlaceholder />
          </div>
        ) : (
          <Image
            src={spriteUrl(id)}
            alt={name}
            fill
            className="object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-200"
            unoptimized
            onError={() => setImgError(true)}
          />
        )}
      </div>

      <h2
        className="font-semibold text-text capitalize text-sm text-center truncate"
        title={name}
      >
        {name}
      </h2>
    </Link>
  );
}
