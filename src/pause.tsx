import { showHUD } from "@raycast/api";
import { sonosService } from "./sonos-service";

export default async function Pause(): Promise<void> {
  const success = await sonosService.pause();
  await showHUD(success ? "Paused" : "Failed to pause");
}
