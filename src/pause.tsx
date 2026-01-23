import { showHUD } from "@raycast/api";
import { sonosService } from "./sonos-service";

export default async function Pause() {
  const success = await sonosService.pause();

  if (success) {
    await showHUD("Paused");
  } else {
    await showHUD("Failed to pause");
  }
}
