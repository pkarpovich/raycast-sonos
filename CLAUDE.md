# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build Commands

```bash
npm run build    # Build extension
npm run dev      # Development mode (auto-reload)
npm run lint     # Run ESLint
npm run fix-lint # Auto-fix lint issues
```

## Architecture

This is a Raycast extension for controlling Sonos speakers. Uses TypeScript with React for UI components.

### Service Layer (`src/`)

- **sonos-service.ts** - Singleton `sonosService` that wraps `@svrooij/sonos` library. Handles device initialization, favorites fetching via ContentDirectoryService.Browse(), playback control, and device state persistence via Raycast's LocalStorage
- **discovery-service.ts** - mDNS-based device discovery using `bonjour-service`, enriches devices with model info via HTTP calls to device XML endpoints

### Commands (React components)

Each command in `package.json` maps to a `.tsx` file:
- `play-favorite.tsx` - Browse and play Sonos favorites (ObjectID: "FV:2")
- `now-playing.tsx` - Current track display with play/pause control
- `select-device.tsx` - Device picker with mDNS discovery

### Key Patterns

- All commands use the shared `sonosService` singleton
- Device selection persists via LocalStorage keys: `selectedDeviceUuid`, `selectedDeviceIp`
- Auto-discovery prefers "Arc" model devices if no device is selected
- DIDL-Lite XML parsing is done via regex in `parseContainerResult()` for favorite items
- Spotify favorites are played by extracting `spotify:playlist:ID` from container URIs and using the library's `AddUriToQueue` with auto-metadata guessing
