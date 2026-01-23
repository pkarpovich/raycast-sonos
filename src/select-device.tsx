import { Action, ActionPanel, Icon, List, showToast, Toast } from "@raycast/api";
import { useEffect, useState } from "react";
import { sonosService, type DiscoveredDevice } from "./sonos-service";

async function safeToast(options: Toast.Options): Promise<void> {
  try {
    await showToast(options);
  } catch {
    // Ignore - Toast API not available in background
  }
}

export default function SelectDevice() {
  const [devices, setDevices] = useState<DiscoveredDevice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUuid, setSelectedUuid] = useState<string | undefined>();

  useEffect(() => {
    loadDevices();
  }, []);

  async function loadDevices() {
    setIsLoading(true);
    try {
      const [discovered, currentUuid] = await Promise.all([
        sonosService.discoverDevices(),
        sonosService.getSelectedDeviceUuid(),
      ]);
      setDevices(discovered);
      setSelectedUuid(currentUuid);
    } catch (error) {
      await safeToast({ style: Toast.Style.Failure, title: "Discovery failed", message: String(error) });
    } finally {
      setIsLoading(false);
    }
  }

  async function selectDevice(device: DiscoveredDevice) {
    await sonosService.setSelectedDevice(device);
    setSelectedUuid(device.uuid);
    await safeToast({ style: Toast.Style.Success, title: "Device selected", message: device.name });
  }

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search devices...">
      {devices.length === 0 && !isLoading ? (
        <List.EmptyView
          icon={Icon.Warning}
          title="No devices found"
          description="Make sure your Sonos speakers are on the same network"
        />
      ) : (
        devices.map((device) => (
          <List.Item
            key={device.uuid}
            icon={device.uuid === selectedUuid ? Icon.CheckCircle : Icon.Speaker}
            title={device.name}
            subtitle={device.ip}
            accessories={[
              device.uuid === selectedUuid ? { icon: Icon.Star, tooltip: "Selected" } : {},
            ]}
            actions={
              <ActionPanel>
                <Action title="Select Device" onAction={() => selectDevice(device)} icon={Icon.CheckCircle} />
                <Action title="Refresh" onAction={loadDevices} icon={Icon.ArrowClockwise} />
              </ActionPanel>
            }
          />
        ))
      )}
    </List>
  );
}
