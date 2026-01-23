import { showHUD } from "@raycast/api";
import { sonosService } from "./sonos-service";

export default async function PreviousTrack() {
  const success = await sonosService.previous();

  if (success) {
    await showHUD("Previous track");
  } else {
    await showHUD("Failed to go back");
  }
}
