/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Default Device UUID - UUID of the default Sonos device (leave empty for auto-discovery) */
  "deviceUuid"?: string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `play-favorite` command */
  export type PlayFavorite = ExtensionPreferences & {}
  /** Preferences accessible in the `now-playing` command */
  export type NowPlaying = ExtensionPreferences & {}
  /** Preferences accessible in the `select-device` command */
  export type SelectDevice = ExtensionPreferences & {}
  /** Preferences accessible in the `play-pause` command */
  export type PlayPause = ExtensionPreferences & {}
  /** Preferences accessible in the `next-track` command */
  export type NextTrack = ExtensionPreferences & {}
  /** Preferences accessible in the `previous-track` command */
  export type PreviousTrack = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `play-favorite` command */
  export type PlayFavorite = {}
  /** Arguments passed to the `now-playing` command */
  export type NowPlaying = {}
  /** Arguments passed to the `select-device` command */
  export type SelectDevice = {}
  /** Arguments passed to the `play-pause` command */
  export type PlayPause = {}
  /** Arguments passed to the `next-track` command */
  export type NextTrack = {}
  /** Arguments passed to the `previous-track` command */
  export type PreviousTrack = {}
}

