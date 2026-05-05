'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ChevronRight, Star, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { spriteUrl, idFromUrl } from '@/lib/pokemon';
import { usePokemonDetail, type ChainLink, type EvolutionDetail } from '@/hooks/use-pokemon';
import { useToggleFavorite } from '@/hooks/use-favorites';

const TYPE_COLORS: Record<string, string> = {
  normal:   'bg-gray-400 text-white',
  fire:     'bg-orange-500 text-white',
  water:    'bg-blue-500 text-white',
  electric: 'bg-yellow-400 text-gray-900',
  grass:    'bg-green-500 text-white',
  ice:      'bg-cyan-300 text-gray-900',
  fighting: 'bg-red-700 text-white',
  poison:   'bg-purple-500 text-white',
  ground:   'bg-yellow-600 text-white',
  flying:   'bg-indigo-400 text-white',
  psychic:  'bg-pink-500 text-white',
  bug:      'bg-lime-500 text-gray-900',
  rock:     'bg-yellow-700 text-white',
  ghost:    'bg-purple-700 text-white',
  dragon:   'bg-indigo-700 text-white',
  dark:     'bg-gray-700 text-white',
  steel:    'bg-slate-400 text-gray-900',
  fairy:    'bg-pink-300 text-gray-900',
};

const TYPE_HEX: Record<string, string> = {
  normal:   '#9ca3af',
  fire:     '#f97316',
  water:    '#3b82f6',
  electric: '#facc15',
  grass:    '#22c55e',
  ice:      '#67e8f9',
  fighting: '#b91c1c',
  poison:   '#a855f7',
  ground:   '#ca8a04',
  flying:   '#818cf8',
  psychic:  '#ec4899',
  bug:      '#84cc16',
  rock:     '#a16207',
  ghost:    '#7e22ce',
  dragon:   '#4338ca',
  dark:     '#374151',
  steel:    '#94a3b8',
  fairy:    '#f9a8d4',
};

const STAT_COLORS: Record<string, string> = {
  hp:               'bg-red-500',
  attack:           'bg-orange-500',
  defense:          'bg-yellow-500',
  'special-attack': 'bg-blue-500',
  'special-defense':'bg-green-500',
  speed:            'bg-pink-500',
};

const STAT_LABELS: Record<string, string> = {
  hp:               'HP',
  attack:           'Atk',
  defense:          'Def',
  'special-attack': 'Sp.Atk',
  'special-defense':'Sp.Def',
  speed:            'Speed',
};

function getFlavorText(entries: { flavor_text: string; language: { name: string } }[]) {
  const english = entries.filter((e) => e.language.name === 'en');
  if (!english.length) return null;
  return english[english.length - 1].flavor_text
    .replace(/\f/g, ' ')
    .replace(/\n/g, ' ');
}

function getGenus(genera: { genus: string; language: { name: string } }[]) {
  return genera.find((g) => g.language.name === 'en')?.genus ?? null;
}

function getEvolutionLabel(details: EvolutionDetail | null | undefined): string {
  if (!details) return '';
  const { trigger, min_level, item, min_happiness } = details;
  if (trigger.name === 'level-up') {
    if (min_level) return `Lv. ${min_level}`;
    if (min_happiness) return 'Friendship';
    return 'Level up';
  }
  if (trigger.name === 'use-item') return item?.name.replace(/-/g, ' ') ?? 'Item';
  if (trigger.name === 'trade') return 'Trade';
  return trigger.name.replace(/-/g, ' ');
}

type EvoEntry = { id: number; name: string; details?: EvolutionDetail | null };

function getEvolutionStages(chain: ChainLink): EvoEntry[][] {
  const stages: EvoEntry[][] = [];
  stages.push([{ id: idFromUrl(chain.species.url), name: chain.species.name }]);

  if (chain.evolves_to.length > 0) {
    stages.push(
      chain.evolves_to.map((e) => ({
        id: idFromUrl(e.species.url),
        name: e.species.name,
        details: e.evolution_details[0] ?? null,
      })),
    );

    const stage2 = chain.evolves_to.flatMap((e) =>
      e.evolves_to.map((e2) => ({
        id: idFromUrl(e2.species.url),
        name: e2.species.name,
        details: e2.evolution_details[0] ?? null,
      })),
    );
    if (stage2.length > 0) stages.push(stage2);
  }

  return stages;
}

function LoadingSkeleton() {
  return (
    <main className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-6 w-20 bg-card rounded-lg" />
          <div className="h-8 w-24 bg-card rounded-lg" />
        </div>
        <div className="bg-card rounded-2xl h-72 border border-card-border" />
        <div className="bg-card rounded-2xl h-16 border border-card-border" />
        <div className="bg-card rounded-2xl h-28 border border-card-border" />
        <div className="bg-card rounded-2xl h-52 border border-card-border" />
        <div className="bg-card rounded-2xl h-36 border border-card-border" />
      </div>
    </main>
  );
}

export default function PokemonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [shiny, setShiny] = useState(false);

  const { pokemon: pokemonQuery, species: speciesQuery, evolutionChain: evoQuery } =
    usePokemonDetail(id);
  const { favoritesMap, toggle, isToggling } = useToggleFavorite();

  if (pokemonQuery.isLoading) return <LoadingSkeleton />;

  if (pokemonQuery.isError || !pokemonQuery.data) {
    return (
      <main className="flex-1 flex items-center justify-center">
        <p className="text-red-400">
          {(pokemonQuery.error as Error)?.message ?? 'Pokémon not found'}
        </p>
      </main>
    );
  }

  const p = pokemonQuery.data;
  const spec = speciesQuery.data;
  const evo = evoQuery.data;

  const primaryType = p.types[0]?.type.name ?? 'normal';
  const secondaryType = p.types[1]?.type.name;
  const typeColor = TYPE_HEX[primaryType] ?? '#9ca3af';
  const typeColor2 = secondaryType ? (TYPE_HEX[secondaryType] ?? typeColor) : typeColor;

  const normalSprite =
    p.sprites.other?.['official-artwork']?.front_default ?? p.sprites.front_default;
  const shinySprite =
    p.sprites.other?.['official-artwork']?.front_shiny ?? p.sprites.front_shiny;
  const currentSprite = shiny && shinySprite ? shinySprite : normalSprite;

  const isFav = favoritesMap.has(p.id);
  const isTogglingFav = isToggling(p.id);

  const flavorText = spec ? getFlavorText(spec.flavor_text_entries) : null;
  const genus = spec ? getGenus(spec.genera) : null;
  const genderRate = spec?.gender_rate;

  const evoStages = evo ? getEvolutionStages(evo.chain) : null;
  const statTotal = p.stats.reduce((sum, { base_stat }) => sum + base_stat, 0);

  return (
    <main className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-text-muted hover:text-text text-sm transition-colors"
          >
            ← Back
          </button>
          <button
            onClick={(e) => toggle(e, p.id, p.name)}
            disabled={isTogglingFav}
            aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50',
              isFav
                ? 'bg-star-active/20 text-star-active hover:bg-star-active/30'
                : 'bg-secondary text-text-muted hover:text-star-hover hover:bg-secondary-hover',
            )}
          >
            <Star className={cn('w-4 h-4', isFav && 'fill-star-active')} />
            {isFav ? 'Saved' : 'Favorite'}
          </button>
        </div>

        {/* Hero card */}
        <div className="relative bg-card border border-card-border rounded-2xl overflow-hidden">
          {/* Type gradient backdrop */}
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 25% 60%, ${typeColor} 0%, ${typeColor2} 45%, transparent 70%)`,
            }}
          />

          <div className="relative p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start">
            {/* Sprite */}
            <div className="flex flex-col items-center gap-3 shrink-0">
              <div className="relative w-52 h-52">
                <Image
                  src={currentSprite}
                  alt={p.name}
                  fill
                  className="object-contain drop-shadow-2xl"
                  unoptimized
                />
                {shiny && (
                  <Sparkles className="absolute top-1 right-1 w-5 h-5 text-yellow-400 drop-shadow" />
                )}
              </div>

              {shinySprite && (
                <div className="flex rounded-lg overflow-hidden border border-card-border text-xs font-medium">
                  <button
                    onClick={() => setShiny(false)}
                    className={cn(
                      'px-3 py-1.5 transition-colors',
                      !shiny
                        ? 'bg-accent text-bg'
                        : 'bg-secondary text-text-muted hover:text-text',
                    )}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => setShiny(true)}
                    className={cn(
                      'px-3 py-1.5 flex items-center gap-1 transition-colors',
                      shiny
                        ? 'bg-star-active text-gray-900'
                        : 'bg-secondary text-text-muted hover:text-text',
                    )}
                  >
                    <Sparkles className="w-3 h-3" />
                    Shiny
                  </button>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col gap-3 text-center sm:text-left">
              <div>
                <p className="text-text-muted text-xs font-mono">
                  #{String(p.id).padStart(3, '0')}
                </p>
                <h1 className="text-3xl font-bold text-text capitalize mt-0.5">{p.name}</h1>
                {genus && (
                  <p className="text-text-muted text-sm italic mt-1">{genus}</p>
                )}
              </div>

              {/* Types + badges */}
              <div className="flex gap-2 justify-center sm:justify-start flex-wrap">
                {p.types.map(({ type }) => (
                  <span
                    key={type.name}
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${TYPE_COLORS[type.name] ?? 'bg-gray-400 text-white'}`}
                  >
                    {type.name}
                  </span>
                ))}
                {spec?.is_legendary && (
                  <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-semibold">
                    Legendary
                  </span>
                )}
                {spec?.is_mythical && (
                  <span className="px-3 py-1 rounded-full bg-purple-600 text-white text-xs font-semibold">
                    Mythical
                  </span>
                )}
              </div>

              {/* Physical / gender grid */}
              <div className="grid grid-cols-2 gap-2 mt-1">
                <div className="bg-secondary/50 rounded-xl p-3">
                  <p className="text-text-muted text-xs uppercase tracking-wide font-medium">Height</p>
                  <p className="text-text font-semibold mt-0.5">{(p.height / 10).toFixed(1)} m</p>
                </div>
                <div className="bg-secondary/50 rounded-xl p-3">
                  <p className="text-text-muted text-xs uppercase tracking-wide font-medium">Weight</p>
                  <p className="text-text font-semibold mt-0.5">{(p.weight / 10).toFixed(1)} kg</p>
                </div>
                {genderRate !== undefined && genderRate !== -1 && (
                  <>
                    <div className="bg-secondary/50 rounded-xl p-3">
                      <p className="text-text-muted text-xs uppercase tracking-wide font-medium">♂ Male</p>
                      <p className="text-blue-400 font-semibold mt-0.5">
                        {(((8 - genderRate) / 8) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div className="bg-secondary/50 rounded-xl p-3">
                      <p className="text-text-muted text-xs uppercase tracking-wide font-medium">♀ Female</p>
                      <p className="text-pink-400 font-semibold mt-0.5">
                        {((genderRate / 8) * 100).toFixed(1)}%
                      </p>
                    </div>
                  </>
                )}
                {genderRate === -1 && (
                  <div className="bg-secondary/50 rounded-xl p-3 col-span-2">
                    <p className="text-text-muted text-xs uppercase tracking-wide font-medium">Gender</p>
                    <p className="text-text font-semibold mt-0.5">Genderless</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Flavor text */}
        {flavorText && (
          <div className="bg-card border border-card-border rounded-2xl px-6 py-4">
            <p className="text-text-secondary text-sm italic leading-relaxed">
              &ldquo;{flavorText}&rdquo;
            </p>
          </div>
        )}

        {/* Abilities */}
        <div className="bg-card border border-card-border rounded-2xl p-5">
          <h3 className="text-text-muted text-xs uppercase tracking-widest font-semibold mb-3">
            Abilities
          </h3>
          <div className="flex flex-wrap gap-2">
            {p.abilities.map(({ ability, is_hidden }) => (
              <div
                key={ability.name}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium capitalize',
                  is_hidden
                    ? 'bg-purple-500/20 border border-purple-500/30 text-purple-300'
                    : 'bg-secondary text-text',
                )}
              >
                {ability.name.replace(/-/g, ' ')}
                {is_hidden && (
                  <span className="text-xs text-purple-400 font-normal normal-case">hidden</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Base Stats */}
        <div className="bg-card border border-card-border rounded-2xl p-5">
          <h3 className="text-text-muted text-xs uppercase tracking-widest font-semibold mb-4">
            Base Stats
          </h3>
          <div className="space-y-3">
            {p.stats.map(({ stat, base_stat }) => (
              <div key={stat.name} className="flex items-center gap-3">
                <span className="text-xs text-text-muted w-14 shrink-0 text-right">
                  {STAT_LABELS[stat.name] ?? stat.name}
                </span>
                <span className="text-xs font-bold text-text w-8 text-right shrink-0">
                  {base_stat}
                </span>
                <div className="flex-1 bg-secondary rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${STAT_COLORS[stat.name] ?? 'bg-gray-500'}`}
                    style={{ width: `${Math.min(100, (base_stat / 255) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="flex items-center gap-3 pt-2 border-t border-card-border">
              <span className="text-xs text-text-muted w-14 shrink-0 text-right font-semibold">
                Total
              </span>
              <span className="text-xs font-bold text-text w-8 text-right shrink-0">
                {statTotal}
              </span>
              <div className="flex-1" />
            </div>
          </div>
        </div>

        {/* Evolution chain */}
        {evoStages && evoStages.length > 1 && (
          <div className="bg-card border border-card-border rounded-2xl p-5">
            <h3 className="text-text-muted text-xs uppercase tracking-widest font-semibold mb-4">
              Evolution
            </h3>
            <div className="overflow-x-auto">
              <div className="flex items-center gap-0 py-2 w-fit mx-auto">
                {evoStages.map((stage, si) => (
                  <div key={si} className="flex items-center">
                    {si > 0 && (
                      <ChevronRight className="w-5 h-5 text-text-muted mx-2 shrink-0" />
                    )}
                    <div className="flex flex-col gap-2 items-center">
                      {stage.map((entry) => (
                        <Link
                          key={entry.id}
                          href={`/pokemon/${entry.id}`}
                          className={cn(
                            'flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all hover:bg-secondary min-w-[80px]',
                            entry.id === p.id && 'bg-accent/10 border border-accent/30',
                          )}
                        >
                          {entry.details && si > 0 && (
                            <span className="text-[10px] text-text-muted whitespace-nowrap capitalize">
                              {getEvolutionLabel(entry.details)}
                            </span>
                          )}
                          <Image
                            src={spriteUrl(entry.id)}
                            alt={entry.name}
                            width={64}
                            height={64}
                            className="object-contain"
                            unoptimized
                          />
                          <span
                            className={cn(
                              'text-xs capitalize font-medium text-center',
                              entry.id === p.id ? 'text-accent' : 'text-text',
                            )}
                          >
                            {entry.name}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
