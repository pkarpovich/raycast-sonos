import { Action, ActionPanel, Icon, List, Toast } from "@raycast/api";
import { useCallback, useEffect, useState } from "react";
import { sonosService, type PlaylistItem } from "./sonos-service";
import { safeToast } from "./utils";

export default function PlayFavorite(): JSX.Element {
  const [favorites, setFavorites] = useState<PlaylistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await sonosService.getFavorites();
      setFavorites(items);

      if (items.length === 0) {
        await safeToast({ style: Toast.Style.Animated, title: "No favorites found" });
      }
    } catch (error) {
      await safeToast({ style: Toast.Style.Failure, title: "Failed to load favorites", message: String(error) });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handlePlayFavorite = useCallback(
    (favorite: PlaylistItem) => async () => {
      const toast = await safeToast({ style: Toast.Style.Animated, title: "Starting playback..." });
      const success = await sonosService.playUri(favorite.uri, favorite.metadata);

      if (!toast) return;

      if (success) {
        toast.style = Toast.Style.Success;
        toast.title = "Now playing";
        toast.message = favorite.title;
      } else {
        toast.style = Toast.Style.Failure;
        toast.title = "Playback failed";
        toast.message = "Could not start favorite";
      }
    },
    []
  );

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search favorites...">
      {favorites.length === 0 && !isLoading ? (
        <List.EmptyView
          icon={Icon.Star}
          title="No favorites found"
          description="Add favorites in the Sonos app first"
        />
      ) : (
        favorites.map((favorite) => (
          <List.Item
            key={favorite.id}
            icon={favorite.albumArtUri ? { source: favorite.albumArtUri } : Icon.Star}
            title={favorite.title}
            actions={
              <ActionPanel>
                <Action title="Play" onAction={handlePlayFavorite(favorite)} icon={Icon.Play} />
                <Action title="Refresh" onAction={loadFavorites} icon={Icon.ArrowClockwise} />
              </ActionPanel>
            }
          />
        ))
      )}
    </List>
  );
}
