import { Action, ActionPanel, Detail, Icon, showToast, Toast } from "@raycast/api";
import { useEffect, useState } from "react";
import { sonosService, type CurrentTrack } from "./sonos-service";

async function safeToast(options: Toast.Options): Promise<void> {
  try {
    await showToast(options);
  } catch {
    // Ignore - Toast API not available in background
  }
}

export default function NowPlaying() {
  const [track, setTrack] = useState<CurrentTrack | null>(null);
  const [playState, setPlayState] = useState<string>("STOPPED");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNowPlaying();
    const interval = setInterval(loadNowPlaying, 5000);
    return () => clearInterval(interval);
  }, []);

  async function loadNowPlaying() {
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
  }

  async function togglePlayPause() {
    const success = await sonosService.togglePlayPause();
    if (success) {
      await loadNowPlaying();
    } else {
      await safeToast({ style: Toast.Style.Failure, title: "Failed to toggle playback" });
    }
  }

  const isPlaying = playState === "PLAYING" || playState === "TRANSITIONING";
  const deviceName = sonosService.getDevice()?.Name || "Unknown Device";

  const markdown = track
    ? `
# ${track.title || "Unknown Track"}

${track.artist ? `**Artist:** ${track.artist}` : ""}

${track.album ? `**Album:** ${track.album}` : ""}

${track.albumArtUri ? `![Album Art](${track.albumArtUri})` : ""}

---

**Device:** ${deviceName}

**Status:** ${isPlaying ? "Playing" : "Paused"}
`
    : `
# Nothing Playing

No track is currently playing on **${deviceName}**.

**Status:** ${playState}
`;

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
