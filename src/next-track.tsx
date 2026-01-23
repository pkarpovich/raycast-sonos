import { showHUD } from "@raycast/api";
import { sonosService } from "./sonos-service";

export default async function NextTrack(): Promise<void> {
  const success = await sonosService.next();
  await showHUD(success ? "Next track" : "Failed to skip");
}
