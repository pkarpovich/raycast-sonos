import { showHUD } from "@raycast/api";
import { sonosService } from "./sonos-service";

export default async function NextTrack() {
  const success = await sonosService.next();

  if (success) {
    await showHUD("Next track");
  } else {
    await showHUD("Failed to skip");
  }
}
