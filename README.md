# Wand Arcade

Catch stars, trace runes, pop ghosts, and program your own magic in a pixel art arcade.

![Wand Arcade game selection](docs/arcade.png)

## Play

[Download the browser game](https://github.com/lobolobo12/wand-arcade/releases/latest/download/WandArcade.html) and open **WandArcade.html** in a recent browser. Everything runs locally. No account or wand is required.

| Game | How to play |
| --- | --- |
| Starfall | Slide the hat left and right with a finger, mouse or arrow keys. Dodge meteors and build a five-star streak for double points. |
| Rune Rush | Start at the gold dot and trace each rune in a single stroke. |
| Ghost Pop | Tap purple and gold ghosts. Watch out for the red ones. |
| Spell Lab | Choose when your spell runs and arrange blocks for colors, effects, delays and sounds. Cast it on the sky, inspect its code and try five challenges. |

Scores and spells stay on your device.

## Optional Kano wand

The Bluetooth connection is experimental. It has been tested with simulated motion and button data. Physical wand testing is still needed.

1. Wake the wand and disconnect it from other apps.
2. Select **Connect Wand** in the arcade. In the browser, use a Web Bluetooth capable Chrome installation on HTTPS or localhost.
3. Choose your Kano wand. Aim at each calibration dot and press the wand button.
4. Check the pointer on the test screen, then select **Done**. Point to move the hat, press to pop ghosts or hold to trace. To correct drift, aim at the middle and select **Center wand**.

This is an independent project. It includes original games and illustrations. It has no affiliation with Kano or the makers of the original kit.

## Development

Serve this directory with `python3 -m http.server 3000` and open `http://localhost:3000/`. The game has no build step or external runtime dependencies. Run `node offline.cjs` to produce the standalone browser download.

Run `node tests/bluetooth.cjs` for the simulated Web Bluetooth test. With Playwright and Chromium installed, run `node tests/play.cjs http://localhost:3000/` for game, lab, layout and simulated Android bridge tests. Set `CHROMIUM` to a custom browser executable if needed.

## Credits

The hardware interface follows the public [kano-wand Node module](https://www.npmjs.com/package/kano-wand) and [GammaGames' wand library](https://github.com/GammaGames/kano_wand). The landscape, game covers and playfields were generated for this project. The pixel logo, sprites and effects are drawn in code. Jersey 10 and Nunito are bundled under the [SIL Open Font License](assets/Jersey10-OFL.txt). See also [Nunito's license](assets/Nunito-OFL.txt).
