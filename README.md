# Sonos for Raycast

Control your Sonos speakers and play playlists directly from Raycast with mDNS discovery support.

## Features

- **mDNS Discovery**: Works across VLANs if your router has mDNS reflection enabled (UniFi, etc.)
- **Play Playlists**: Browse and play your Sonos playlists
- **Play Favorites**: Quick access to your Sonos favorites
- **Now Playing**: View currently playing track with album art
- **Device Selection**: Select which Sonos speaker to control

## Commands

| Command | Description |
|---------|-------------|
| Play Playlist | Browse and play Sonos playlists |
| Play Favorite | Browse and play Sonos favorites |
| Now Playing | Show currently playing track |
| Select Device | Choose which Sonos device to control |

## Installation

1. Clone this repository
2. Run `npm install`
3. Run `npm run dev` to start development mode
4. Open Raycast and search for "Sonos"

## Setup

1. Run **Select Device** to discover and select your Sonos speaker
2. Use **Play Playlist** or **Play Favorite** to start music
3. Use **Now Playing** to see what's playing

## Network Requirements

This extension uses mDNS (Bonjour) for device discovery. If your Sonos speakers are on a different VLAN:

- Enable mDNS reflection/relay on your router
- UniFi: Settings → Networks → Enable "mDNS" for your networks
- Other routers: Look for "Bonjour forwarding" or "mDNS relay"

## Development

```bash
pnpm install      # Install dependencies
pnpm dev          # Start development mode
pnpm lint         # Run linter
pnpm build        # Build for production
```

With [mise](https://mise.jdx.dev/):
```bash
mise install      # Install Node.js 24 and pnpm 10
mise run dev      # Start development mode
mise run lint     # Run linter
mise run build    # Build for production
```

## License

MIT
