import { showToast, Toast } from "@raycast/api";

export async function safeToast(options: Toast.Options): Promise<Toast | null> {
  try {
    return await showToast(options);
  } catch {
    return null;
  }
}
