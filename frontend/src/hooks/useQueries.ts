import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { ExternalBlob } from '../backend';

export function useGetAllWallpapers() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, ExternalBlob]>>({
    queryKey: ['wallpapers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWallpapers();
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 5,
  });
}

export function useAddWallpaper() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, blob }: { id: string; blob: ExternalBlob }) => {
      if (!actor) throw new Error('Actor not initialized');
      await actor.addWallpaper(id, blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallpapers'] });
    },
  });
}

export function useRemoveWallpaper() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not initialized');
      await actor.removeWallpaper(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallpapers'] });
    },
  });
}
