# UnDuck for Android

[![Android](https://github.com/tyanochkuby/unduck-android/actions/workflows/android.yml/badge.svg)](https://github.com/tyanochkuby/unduck-android/actions/workflows/android.yml)

Use [UnDuck](https://unduck.link) as the search engine on Android. Every search opens `https://unduck.link?q=<query>` in your default browser, and UnDuck resolves DuckDuckGo-style `!bangs` on its side.

The UI is built with [NitroUI](https://nitro-ui.com), which renders real Android views from React and TypeScript.

## Install

Download the APK from the [latest release](https://github.com/tyanochkuby/unduck-android/releases/latest) and open it on your phone. Android will ask you to allow installs from your browser or file manager.

## Features

- **Search screen**: opens with the keyboard up and the search bar at the bottom, near your thumb. Suggestions come from your history and DuckDuckGo autocomplete as you type. Recent searches show when the field is empty; tap the arrow to copy a suggestion into the field, or the cross to forget a past search.
- **Material You**: colors follow your wallpaper, in light and dark mode.
- **Home-screen widget**: a search-bar widget that opens the search screen as an overlay on the home screen. The bar morphs out of the widget while the home screen blurs behind it, and shrinks back into the widget on Back. The app offers to add it.
- **System search**: apps and launchers that send a web search can use UnDuck, and "Search with UnDuck" appears when you select or share text.

Searches from the system go through `SearchActivity`, a native activity with no UI that skips the JavaScript runtime and opens the browser straight away.

## Default search engine app

Android 17 QPR2 added Settings › Apps › Default apps › Default search engine app, which replaces the launcher's search bar with the chosen app's widget. UnDuck declares a `searchbox` widget, but the list only shows apps that are also on Google's allowlist of approved choice-screen search providers. The `SEARCH_ENGINE` role rejects every other package, even through `adb shell cmd role add-role-holder` with qualification bypass enabled. Until UnDuck is approved, use the widget instead.

## Build

Requirements: Bun, JDK 17, Android SDK 36, NDK 29.0.14206865, CMake 3.22.1. Set `ANDROID_HOME` and put `platform-tools` on `PATH`.

```sh
bun install
bun run typecheck
bun run android --device <adb-serial> --release
```

The release APK is written to `android/app/build/outputs/apk/release/app-release.apk`. Local builds are signed with the debug keystore.

## Release

Push a version tag and the [Android workflow](.github/workflows/android.yml) builds the APK, signs it with the release key and attaches it to a GitHub release:

```sh
git tag v1.0.0
git push origin v1.0.0
```

Pushes to `main` and pull requests build the APK too and keep it as a workflow artifact. The release key comes from the `RELEASE_KEYSTORE_BASE64`, `RELEASE_KEYSTORE_PASSWORD` and `RELEASE_KEY_ALIAS` repository secrets. Android only installs updates signed with the same key, so keep a backup of the keystore.

For development with Fast Refresh, run `bun run start` and press `a`.
