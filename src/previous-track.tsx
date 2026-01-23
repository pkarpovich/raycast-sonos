import { showHUD } from "@raycast/api";
import { sonosService } from "./sonos-service";

export default async function PreviousTrack(): Promise<void> {
  const success = await sonosService.previous();
  await showHUD(success ? "Previous track" : "Failed to go back");
}
