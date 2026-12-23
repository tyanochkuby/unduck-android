# UnDuck for Android

[![Android](https://github.com/tyanochkuby/unduck-android/actions/workflows/android.yml/badge.svg)](https://github.com/tyanochkuby/unduck-android/actions/workflows/android.yml)

Use [UnDuck](https://unduck.link) as the search engine on Android. The app resolves DuckDuckGo-style `!bangs` on the phone with UnDuck's own bang table and opens the destination straight in your default browser, so there's no detour through unduck.link. Searches without a bang go to Google, like on unduck.link, unless you pick another default. The table is cached on the phone and refreshed at most once a day, and until the first download finishes, searches go through unduck.link.

The UI is built with [NitroUI](https://nitro-ui.com), which renders real Android views from React and TypeScript.

## Install

Download the APK from the [latest release](https://github.com/tyanochkuby/unduck-android/releases/latest) and open it on your phone. Android will ask you to allow installs from your browser or file manager.

## Features

- **Search screen**: opens with the keyboard up. Suggestions come from your history and DuckDuckGo autocomplete as you type. Recent searches show when the field is empty; tap the arrow to copy a suggestion into the field, or the cross to forget a past search.
- **Bang suggestions**: type `!` and part of a bang or a site's name, like `!git`, to see matching bangs. The ones you use most come first.
- **Bang settings**: tap the sliders in the search bar to choose where searches without a bang go, add your own bangs, and edit built-in ones or reset them to their defaults.
- **Material You**: colors follow your wallpaper, in light and dark mode.
- **Home-screen widget**: a search-bar widget. The launcher grows it into the search screen and shrinks the screen back into it on Back or the home gesture. The app offers to add it.
- **System search**: apps and launchers that send a web search can use UnDuck, and "Search with UnDuck" appears when you select or share text.

Searches from the system go through `SearchActivity`, a native activity with no UI that skips the JavaScript runtime and opens the browser straight away.

## Default search engine app

Android 17 QPR2 added Settings › Apps › Default apps › Default search engine app, which replaces the launcher's search bar with the chosen app's widget. The list only shows apps on Google's allowlist of choice-screen search providers, but Android merges in a local allowlist that the shell can edit, so UnDuck can add itself with shell permissions.

With [Shizuku](https://github.com/RikkaApps/Shizuku) running, tap **Set** on the card at the bottom of the search screen and allow UnDuck to use Shizuku. Or run these over adb:

```sh
adb shell cmd allowlist add-packages-with-metadata 7 io.github.tyanochkuby.unduck unduck:boolean:true
adb shell cmd role add-role-holder android.app.role.SEARCH_ENGINE io.github.tyanochkuby.unduck
```

UnDuck stays the default across reboots and updates. The local allowlist doesn't survive a reboot, so if you pick another engine later, run the commands or tap Set again to get UnDuck back.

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
