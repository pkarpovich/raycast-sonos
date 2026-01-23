import { showHUD } from "@raycast/api";
import { sonosService } from "./sonos-service";

export default async function PlayPause(): Promise<void> {
  const wasPlaying = (await sonosService.getPlayState()) === "PLAYING";
  const success = await sonosService.togglePlayPause();
  await showHUD(success ? (wasPlaying ? "Paused" : "Playing") : "Failed to toggle");
}
