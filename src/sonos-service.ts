import { SonosDevice } from "@svrooij/sonos";
import { LocalStorage } from "@raycast/api";
import { discoverSonosDevices, type DiscoveredDevice } from "./discovery-service";

export type { DiscoveredDevice } from "./discovery-service";

export type PlaylistItem = {
  id: string;
  title: string;
  uri: string;
  albumArtUri?: string;
  metadata?: string;
};

export type CurrentTrack = {
  title?: string;
  artist?: string;
  album?: string;
  albumArtUri?: string;
};

const STORAGE_KEY_DEVICE = "selectedDeviceUuid";
const STORAGE_KEY_IP = "selectedDeviceIp";

class SonosService {
  private device?: SonosDevice;
  private selectedDevice?: DiscoveredDevice;

  async discoverDevices(): Promise<DiscoveredDevice[]> {
    return discoverSonosDevices();
  }

  async getSelectedDeviceUuid(): Promise<string | undefined> {
    return LocalStorage.getItem<string>(STORAGE_KEY_DEVICE);
  }

  async getSelectedDeviceIp(): Promise<string | undefined> {
    return LocalStorage.getItem<string>(STORAGE_KEY_IP);
  }

  async setSelectedDevice(device: DiscoveredDevice): Promise<void> {
    await LocalStorage.setItem(STORAGE_KEY_DEVICE, device.uuid);
    await LocalStorage.setItem(STORAGE_KEY_IP, device.ip);
    this.selectedDevice = device;
    this.device = undefined;
  }

  async initialize(): Promise<boolean> {
    if (this.device) return true;

    let ip = await this.getSelectedDeviceIp();

    if (!ip) {
      const devices = await this.discoverDevices();
      if (devices.length === 0) return false;

      const arcDevice = devices.find((d) => d.model?.toLowerCase().includes("arc"));
      ip = arcDevice?.ip || devices[0].ip;
      console.log("Auto-selected device:", arcDevice?.name || devices[0].name, "at", ip);
    }

    try {
      console.log("Initializing device at:", ip);
      this.device = new SonosDevice(ip);
      await this.device.LoadDeviceData();
      console.log("Device loaded:", this.device.Name, "UUID:", this.device.Uuid);
      return true;
    } catch (error) {
      console.error("Failed to initialize device:", error);
      return false;
    }
  }

  async getFavorites(): Promise<PlaylistItem[]> {
    if (!(await this.initialize())) return [];

    try {
      console.log("Getting favorites from device:", this.device!.Name, "IP:", this.device!.Host);

      const result = await this.device!.ContentDirectoryService.Browse({
        ObjectID: "FV:2",
        BrowseFlag: "BrowseDirectChildren",
        Filter: "*",
        StartingIndex: 0,
        RequestedCount: 100,
        SortCriteria: "",
      });

      console.log("Favorites result:", JSON.stringify(result, null, 2));
      return this.parseContainerResult(result);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      return [];
    }
  }

  private decodeHtmlEntities(str: string): string {
    return str
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
  }

  private parseContainerResult(result: { Result?: string }): PlaylistItem[] {
    if (!result.Result) return [];

    const items: PlaylistItem[] = [];
    const xml = this.decodeHtmlEntities(result.Result);

    const itemOrContainerRegex = /<(item|container)[^>]*>([\s\S]*?)<\/\1>/g;
    let match;

    while ((match = itemOrContainerRegex.exec(xml)) !== null) {
      const fullElement = match[0];
      const content = match[2];

      const idMatch = fullElement.match(/id="([^"]*)"/);
      const titleMatch = content.match(/<dc:title>([^<]*)<\/dc:title>/);
      const resMatch = content.match(/<res[^>]*>([^<]*)<\/res>/);
      const artMatch = content.match(/<upnp:albumArtURI>([^<]*)<\/upnp:albumArtURI>/);

      if (idMatch && titleMatch) {
        const id = idMatch[1];
        const uri = resMatch?.[1] || `x-rincon-cpcontainer:${id}`;

        const resMdMatch = content.match(/<r:resMD>([^<]*)<\/r:resMD>/);
        const metadata = resMdMatch
          ? this.decodeHtmlEntities(resMdMatch[1])
          : this.buildMetadata(fullElement);

        items.push({
          id,
          title: titleMatch[1],
          uri,
          albumArtUri: artMatch?.[1],
          metadata,
        });
      }
    }

    console.log(`Parsed ${items.length} items`);
    return items;
  }

  private buildMetadata(element: string): string {
    return `<DIDL-Lite xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:upnp="urn:schemas-upnp-org:metadata-1-0/upnp/" xmlns:r="urn:schemas-rinconnetworks-com:metadata-1-0/" xmlns="urn:schemas-upnp-org:metadata-1-0/DIDL-Lite/">${element}</DIDL-Lite>`;
  }

  async playUri(uri: string, metadata?: string): Promise<boolean> {
    if (!(await this.initialize())) return false;

    const decodedUri = this.decodeHtmlEntities(uri);
    const decodedMetadata = metadata ? this.decodeHtmlEntities(metadata) : "";

    console.log("Playing URI:", decodedUri);
    console.log("Metadata length:", decodedMetadata.length);

    const isContainer = decodedUri.startsWith("x-rincon-cpcontainer:");

    if (isContainer) {
      return this.playContainer(decodedUri, decodedMetadata);
    }

    try {
      await this.device!.SetAVTransportURI(decodedUri, decodedMetadata);
      await this.device!.Play();
      return true;
    } catch (error) {
      console.error("Play error with SetAVTransportURI:", error);
      return this.playContainer(decodedUri, decodedMetadata);
    }
  }

  private extractSpotifyUri(containerUri: string): string | null {
    const decoded = decodeURIComponent(containerUri);
    const match = decoded.match(/spotify:(track|album|playlist|artist|user:[^:]+:playlist):([a-zA-Z0-9]+)/);
    if (match) {
      return `spotify:${match[1]}:${match[2]}`;
    }
    return null;
  }

  private async playContainer(uri: string, metadata: string): Promise<boolean> {
    const coordinator = this.device!.Coordinator || this.device!;

    const spotifyUri = this.extractSpotifyUri(uri);
    if (spotifyUri) {
      console.log("Extracted Spotify URI:", spotifyUri);
      try {
        await coordinator.AVTransportService.RemoveAllTracksFromQueue({ InstanceID: 0 });
        await coordinator.AddUriToQueue(spotifyUri);
        await coordinator.SwitchToQueue();
        await coordinator.Play();
        return true;
      } catch (error) {
        console.error("Spotify playback via AddUriToQueue failed:", error);
      }
    }

    console.log("Trying direct container playback with metadata...");
    try {
      await coordinator.AVTransportService.RemoveAllTracksFromQueue({ InstanceID: 0 });

      await coordinator.AVTransportService.AddURIToQueue({
        InstanceID: 0,
        EnqueuedURI: uri,
        EnqueuedURIMetaData: metadata,
        DesiredFirstTrackNumberEnqueued: 0,
        EnqueueAsNext: true,
      });

      await coordinator.SwitchToQueue();
      await coordinator.Play();
      return true;
    } catch (error) {
      console.error("Container playback failed:", error);
      return false;
    }
  }

  async getCurrentTrack(): Promise<CurrentTrack | null> {
    if (!(await this.initialize())) return null;

    try {
      const state = await this.device!.GetState();
      const metadata = state.positionInfo.TrackMetaData;

      if (!metadata || typeof metadata === "string") return null;

      return {
        title: metadata.Title,
        artist: metadata.Artist,
        album: metadata.Album,
        albumArtUri: metadata.AlbumArtUri,
      };
    } catch {
      return null;
    }
  }

  async getPlayState(): Promise<string> {
    if (!(await this.initialize())) return "STOPPED";

    try {
      const info = await this.device!.AVTransportService.GetTransportInfo();
      return info.CurrentTransportState;
    } catch {
      return "STOPPED";
    }
  }

  async togglePlayPause(): Promise<boolean> {
    if (!(await this.initialize())) return false;

    try {
      await this.device!.TogglePlayback();
      return true;
    } catch {
      return false;
    }
  }

  async pause(): Promise<boolean> {
    if (!(await this.initialize())) return false;

    try {
      await this.device!.Pause();
      return true;
    } catch {
      return false;
    }
  }

  async next(): Promise<boolean> {
    if (!(await this.initialize())) return false;

    try {
      await this.device!.Next();
      return true;
    } catch {
      return false;
    }
  }

  async previous(): Promise<boolean> {
    if (!(await this.initialize())) return false;

    try {
      await this.device!.Previous();
      return true;
    } catch {
      return false;
    }
  }

  getDevice(): SonosDevice | undefined {
    return this.device;
  }

  getSelectedDeviceName(): string | undefined {
    return this.selectedDevice?.name || this.device?.Name;
  }
}

export const sonosService = new SonosService();
