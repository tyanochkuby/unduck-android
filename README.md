# UnDuck for Android

[![Android](https://github.com/tyanochkuby/unduck-android/actions/workflows/android.yml/badge.svg)](https://github.com/tyanochkuby/unduck-android/actions/workflows/android.yml)

Use [UnDuck](https://unduck.link) as the search engine on Android. Every search opens `https://unduck.link?q=<query>` in your default browser, and UnDuck resolves DuckDuckGo-style `!bangs` on its side.

The UI is built with [NitroUI](https://nitro-ui.com), which renders real Android views from React and TypeScript.

## Install

Download the APK from the [latest release](https://github.com/tyanochkuby/unduck-android/releases/latest) and open it on your phone. Android will ask you to allow installs from your browser or file manager.

## Where it hooks in

- **Digital assistant app**: set UnDuck under Settings › Apps › Default apps › Digital assistant app. The assist gesture (long-press home or swipe from a corner) then opens the search screen.
- **Web search intent**: apps and launchers that fire `ACTION_WEB_SEARCH` can pick UnDuck as the handler.
- **Text selection**: select text anywhere and pick "Search with UnDuck" from the menu.
- **Share sheet**: share text to "Search with UnDuck".
- **The app itself**: type a query and press Enter.

Searches from the system go through `SearchActivity`, a native activity with no UI that skips the JavaScript runtime and opens the browser straight away.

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
