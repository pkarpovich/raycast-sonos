import { Action, ActionPanel, Detail, Icon, Toast } from "@raycast/api";
import { useCallback, useEffect, useState } from "react";
import { sonosService, type CurrentTrack } from "./sonos-service";
import { safeToast } from "./utils";

function buildMarkdown(track: CurrentTrack | null, deviceName: string, isPlaying: boolean, playState: string): string {
  if (!track) {
    return `# Nothing Playing\n\nNo track is currently playing on **${deviceName}**.\n\n**Status:** ${playState}`;
  }

  const lines = [`# ${track.title || "Unknown Track"}`];
  if (track.artist) lines.push(`**Artist:** ${track.artist}`);
  if (track.album) lines.push(`**Album:** ${track.album}`);
  if (track.albumArtUri) lines.push(`![Album Art](${track.albumArtUri})`);
  lines.push("---", `**Device:** ${deviceName}`, `**Status:** ${isPlaying ? "Playing" : "Paused"}`);
  return lines.join("\n\n");
}

export default function NowPlaying(): JSX.Element {
  const [track, setTrack] = useState<CurrentTrack | null>(null);
  const [playState, setPlayState] = useState<string>("STOPPED");
  const [isLoading, setIsLoading] = useState(true);

  const loadNowPlaying = useCallback(async () => {
    try {
      const [currentTrack, state] = await Promise.all([
        sonosService.getCurrentTrack(),
        sonosService.getPlayState(),
      ]);
      setTrack(currentTrack);
      setPlayState(state);
    } catch (error) {
      await safeToast({ style: Toast.Style.Failure, title: "Failed to get now playing", message: String(error) });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const togglePlayPause = useCallback(async () => {
    const success = await sonosService.togglePlayPause();
    if (success) {
      await loadNowPlaying();
      return;
    }
    await safeToast({ style: Toast.Style.Failure, title: "Failed to toggle playback" });
  }, [loadNowPlaying]);

  useEffect(() => {
    loadNowPlaying();
    const interval = setInterval(loadNowPlaying, 5000);
    return () => clearInterval(interval);
  }, [loadNowPlaying]);

  const isPlaying = playState === "PLAYING" || playState === "TRANSITIONING";
  const deviceName = sonosService.getDevice()?.Name || "Unknown Device";
  const markdown = buildMarkdown(track, deviceName, isPlaying, playState);

  return (
    <Detail
      isLoading={isLoading}
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action
            title={isPlaying ? "Pause" : "Play"}
            onAction={togglePlayPause}
            icon={isPlaying ? Icon.Pause : Icon.Play}
          />
          <Action title="Refresh" onAction={loadNowPlaying} icon={Icon.ArrowClockwise} />
        </ActionPanel>
      }
    />
  );
}
