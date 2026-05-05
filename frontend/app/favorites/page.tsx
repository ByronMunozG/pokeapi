'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Pencil, Trash2, Check, X, Star } from 'lucide-react';
import { spriteUrl } from '@/lib/pokemon';
import { useFavorites, useRemoveFavorite, useUpdateFavorite } from '@/hooks/use-favorites';
import type { Favorite } from '@/lib/api';

export default function FavoritesPage() {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [noteText, setNoteText] = useState('');
  const [removingId, setRemovingId] = useState<number | null>(null);

  const { data: favorites = [], isLoading } = useFavorites();
  const removeMutation = useRemoveFavorite();
  const updateMutation = useUpdateFavorite();

  function startEdit(fav: Favorite) {
    setEditingId(fav.id);
    setNoteText(fav.note ?? '');
  }

  function cancelEdit() {
    setEditingId(null);
    setNoteText('');
  }

  async function saveNote(id: number) {
    await updateMutation.mutateAsync({ id, note: noteText });
    setEditingId(null);
  }

  async function handleRemove(id: number) {
    setRemovingId(id);
    try {
      await removeMutation.mutateAsync(id);
    } finally {
      setRemovingId(null);
    }
  }

  if (isLoading) {
    return (
      <main className="flex-1 min-h-0 flex flex-col">
        <div className="max-w-4xl mx-auto w-full px-4 py-6 flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-card border border-card-border rounded-xl p-4 flex gap-4 animate-pulse"
            >
              <div className="shrink-0 w-20 h-20 bg-secondary rounded-lg" />
              <div className="flex-1 flex flex-col gap-2 justify-center">
                <div className="h-3 w-16 bg-secondary rounded" />
                <div className="h-4 w-28 bg-secondary rounded" />
                <div className="h-3 w-48 bg-secondary rounded mt-1" />
              </div>
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (favorites.length === 0) {
    return (
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-4 px-4">
          <Star className="w-14 h-14 text-star" />
          <h2 className="text-text text-xl font-semibold">No favorites yet</h2>
          <p className="text-text-muted text-sm max-w-xs">
            Star any Pokémon from the Pokédex to save it here.
          </p>
          <Link
            href="/"
            className="mt-2 px-5 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors"
          >
            Browse Pokédex
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full px-4 py-6">
        <h1 className="text-text text-lg font-bold mb-4">
          Favorites{' '}
          <span className="text-text-muted font-normal text-sm">({favorites.length})</span>
        </h1>

        <div className="flex flex-col gap-3">
          {favorites.map((fav) => {
            const isEditing = editingId === fav.id;
            const isSaving = updateMutation.isPending && editingId === fav.id;
            const isRemoving = removingId === fav.id;

            return (
              <div
                key={fav.id}
                className="bg-card border border-card-border rounded-xl p-4 flex gap-4 transition-opacity"
                style={{ opacity: isRemoving ? 0.5 : 1 }}
              >
                <Link
                  href={`/pokemon/${fav.pokemonId}`}
                  className="shrink-0 w-20 h-20 flex items-center justify-center hover:scale-110 transition-transform duration-200"
                >
                  <Image
                    src={spriteUrl(fav.pokemonId)}
                    alt={fav.name}
                    width={80}
                    height={80}
                    className="object-contain drop-shadow-md"
                    unoptimized
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-text-muted text-xs font-mono">
                        #{String(fav.pokemonId).padStart(3, '0')}
                      </span>
                      <Link
                        href={`/pokemon/${fav.pokemonId}`}
                        className="block font-semibold text-text capitalize hover:text-accent transition-colors"
                      >
                        {fav.name}
                      </Link>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!isEditing && (
                        <button
                          onClick={() => startEdit(fav)}
                          aria-label="Edit note"
                          className="p-1.5 rounded-lg text-text-muted hover:text-accent hover:bg-secondary transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleRemove(fav.id)}
                        disabled={isRemoving}
                        aria-label="Remove from favorites"
                        className="p-1.5 rounded-lg text-text-muted hover:text-red-400 hover:bg-secondary transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-1 flex flex-col gap-2">
                      <textarea
                        autoFocus
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Add a note…"
                        rows={2}
                        className="w-full bg-secondary border border-card-border rounded-lg px-3 py-2 text-sm text-text placeholder:text-text-muted resize-none focus:outline-none focus:border-accent transition-colors"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveNote(fav.id)}
                          disabled={isSaving}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-accent hover:bg-accent-hover text-bg rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          disabled={isSaving}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary hover:bg-secondary-hover text-text rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : fav.note ? (
                    <p className="text-text-secondary text-sm mt-0.5 leading-snug">{fav.note}</p>
                  ) : (
                    <button
                      onClick={() => startEdit(fav)}
                      className="text-text-muted text-xs mt-0.5 text-left hover:text-accent transition-colors"
                    >
                      + Add a note
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
