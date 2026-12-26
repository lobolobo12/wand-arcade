# Wand Arcade

Pick from **25 mini-games** or program your own magic in Spell Lab. Open **All 25 games** to browse the full collection. Use the music note during play to mute the soundtrack separately from the speaker button for sound effects.

[Watch the 30-second trailer](https://github.com/lobolobo12/wand-arcade/raw/refs/heads/main/downloads/WandArcade-Trailer.mp4)

![Wand Arcade game selection](docs/arcade.png)

## Play

[Download the Android app](https://github.com/lobolobo12/wand-arcade/raw/refs/heads/main/downloads/WandArcade.apk) for Android 8 or later with an up-to-date System WebView. Open the APK on your device to install. This app is distributed directly through GitHub.

[Download the browser game](https://github.com/lobolobo12/wand-arcade/raw/refs/heads/main/downloads/WandArcade.html) and open **WandArcade.html** in a recent browser. Everything runs locally. No account or wand is required.

| Game | How to play |
| --- | --- |
| Starfall | Slide the hat left and right with a finger, mouse or arrow keys. Dodge meteors and build a five-star streak for double points. |
| Rune Rush | Start at the gold dot and trace each rune in a single stroke. |
| Ghost Pop | Tap purple and gold ghosts. Watch out for the red ones. |
| Spell Lab | Choose when your spell runs and arrange blocks for colors, effects, delays and sounds. Cast it on the sky, inspect its code and try five challenges. |

### Explore the rest of the library

| Category | Extra games |
| --- | --- |
| Action | Ember Break, Apple Slice, Dragon Dash, Glow Jar, Aegis |
| Flight | Sky Rider, Meteor Veil, Frost Run, Owl Post |
| Puzzle | Twin Charms, Gem Chain, Potion Panic, Echo Stones, Vault Hunt, Light Switch, Math Mage |
| Timing | Time Lock, Spire Stack, Moon Putt, Star Steps, Sun Garden, Peg Plunge |

Scores, spell blocks, challenge progress, audio preferences and wand sensitivity stay on this device. The [soundtrack](assets/music) includes 23 dedicated original cues and two separate excerpts of the original trailer music for Meteor Veil and Aegis.


## Optional Kano wand

The Bluetooth connection is experimental. It has been tested with simulated motion and button data. Physical wand testing is still needed.

1. Wake the wand and disconnect it from other apps.
2. Select **Connect Wand** in the arcade. In the browser, use a Web Bluetooth capable Chrome installation on HTTPS or localhost.
3. Choose your Kano wand. Aim at each calibration dot and press the wand button.
4. Check the pointer on the test screen, then select **Done**. Point to move the hat, press to pop ghosts or hold to trace. To correct drift, aim at the middle and select **Center wand**.

If small wrist movements move the cursor too far, open **Wand linked** and lower **Sensitivity** from 70% to 50%. Move it up if the edges are hard to reach. Use **Center now**, **Center wand** or the **C** key to reset the neutral position. The meter responds to changes in the angle of the wand. Moving your chair back won't change the angle needed for a full sweep. Smooth aim also makes Ghost Pop targets and Rune Rush checkpoints more forgiving.

This is an independent project. It includes original games and illustrations. It has no affiliation with Kano or the makers of the original kit.

On Android, the app requests nearby device access only if you start pairing. Android 8–11 requires location permission for Bluetooth scanning. The app scans only during setup, lists only matching wands and has no Internet permission.

## Development

Serve this directory with `python3 -m http.server 3000` and open `http://localhost:3000/`. The game has no build step or external runtime dependencies. Run `node offline.cjs` to produce the standalone browser download.

Run `node tests/quests.cjs` to test all 22 new games in portrait and landscape, and `node tests/bluetooth.cjs` for the simulated Web Bluetooth test. With Playwright and Chromium installed, run `node tests/play.cjs http://localhost:3000/` for game, lab, layout and simulated Android bridge tests. Set `CHROMIUM` to a custom browser executable if needed.

To build the Android app, install Java 17 or later, zip, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` to the SDK directory and run `./android/build.sh`. A local debug key is used by default. To sign your own builds, set `KEYSTORE` and `KS_PASS` privately. Build products go into `build/`.

## Credits

The hardware interface follows the public [kano-wand Node module](https://www.npmjs.com/package/kano-wand) and [GammaGames' wand library](https://github.com/GammaGames/kano_wand). The landscape, game covers and playfields were generated for this project. The pixel logo, sprites and effects are drawn in code. The trailer uses animated gameplay from the engine with scripted inputs, custom titles and an original instrumental soundtrack generated with Sound. The individual game scores were also created with Sound. Jersey 10 and Nunito are bundled under the [SIL Open Font License](assets/Jersey10-OFL.txt). See also [Nunito's license](assets/Nunito-OFL.txt).
