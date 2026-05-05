'use client';

import { useMemo, useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { getFavorites, addFavorite, removeFavorite, updateFavorite, type Favorite } from '@/lib/api';
import { useSocket } from '@/app/providers/socket-provider';

const QUERY_KEY = ['favorites'] as const;

function cap(name: string) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function useFavorites() {
  const queryClient = useQueryClient();
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    const onAdded = (payload: Favorite) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success(`${cap(payload.name)} added to favorites`, {
        toastId: `fav-added-${payload.id}`,
      });
    };

    const onRemoved = (payload: { id: number }) => {
      const cached = queryClient.getQueryData<Favorite[]>(QUERY_KEY);
      const name = cached?.find((f) => f.id === payload.id)?.name;
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.info(`${name ? cap(name) : 'Pokémon'} removed from favorites`, {
        toastId: `fav-removed-${payload.id}`,
      });
    };

    const onUpdated = (payload: Favorite) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.info(`Note updated for ${cap(payload.name)}`, {
        toastId: `fav-updated-${payload.id}`,
      });
    };

    socket.on('favorite:added', onAdded);
    socket.on('favorite:removed', onRemoved);
    socket.on('favorite:updated', onUpdated);

    return () => {
      socket.off('favorite:added', onAdded);
      socket.off('favorite:removed', onRemoved);
      socket.off('favorite:updated', onUpdated);
    };
  }, [socket, queryClient]);

  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getFavorites,
  });
}

export function useFavoritesMap() {
  const { data = [] } = useFavorites();
  return useMemo(
    () => new Map(data.map((f) => [f.pokemonId, f.id])),
    [data],
  );
}

export function useAddFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addFavorite,
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

export function useRemoveFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeFavorite,
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

export function useUpdateFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: number; note: string }) =>
      updateFavorite(id, { note }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

export function useToggleFavorite() {
  const favoritesMap = useFavoritesMap();
  const [toggling, setToggling] = useState<Set<number>>(new Set());
  const addMutation = useAddFavorite();
  const removeMutation = useRemoveFavorite();

  async function toggle(e: React.MouseEvent, pokemonId: number, name: string) {
    e.preventDefault();
    e.stopPropagation();
    if (toggling.has(pokemonId)) return;

    setToggling((prev) => new Set(prev).add(pokemonId));
    try {
      const existingId = favoritesMap.get(pokemonId);
      if (existingId !== undefined) {
        await removeMutation.mutateAsync(existingId);
      } else {
        await addMutation.mutateAsync({ pokemonId, name });
      }
    } finally {
      setToggling((prev) => {
        const s = new Set(prev);
        s.delete(pokemonId);
        return s;
      });
    }
  }

  return {
    favoritesMap,
    toggle,
    isToggling: (pokemonId: number) => toggling.has(pokemonId),
  };
}
