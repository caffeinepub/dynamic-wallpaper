import { useMemo } from 'react';
import { useGetAllWallpapers } from './useQueries';

export interface WallpaperItem {
  id: string;
  url: string;
  isDefault: boolean;
}

const DEFAULT_WALLPAPERS: WallpaperItem[] = [
  { id: 'default-1', url: '/assets/generated/wallpaper-1.dim_1920x1080.jpg', isDefault: true },
  { id: 'default-2', url: '/assets/generated/wallpaper-2.dim_1920x1080.jpg', isDefault: true },
  { id: 'default-3', url: '/assets/generated/wallpaper-3.dim_1920x1080.jpg', isDefault: true },
  { id: 'default-4', url: '/assets/generated/wallpaper-4.dim_1920x1080.jpg', isDefault: true },
];

export function useWallpapers() {
  const { data: backendWallpapers, isLoading, refetch } = useGetAllWallpapers();

  const wallpapers = useMemo<WallpaperItem[]>(() => {
    const uploaded: WallpaperItem[] = (backendWallpapers ?? []).map(([id, blob]) => ({
      id,
      url: blob.getDirectURL(),
      isDefault: false,
    }));
    return [...DEFAULT_WALLPAPERS, ...uploaded];
  }, [backendWallpapers]);

  return { wallpapers, isLoading, refetch };
}
