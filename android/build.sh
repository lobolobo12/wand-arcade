#!/usr/bin/env bash
# Requires the Android SDK platform 35, build-tools 35.0.0, zip, and Java 17+.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_HOME:?Set ANDROID_HOME to your Android SDK}"
sdk="${ANDROID_PLATFORM:-$ANDROID_HOME/platforms/android-35}/android.jar"
tools="${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}"
build="$(pwd)/build"
mkdir -p "$build"/{classes,game,dex}
cp -R assets index.html style.css arcade.js games.js quests.js pixels.js wand.js "$build/game/"
"$tools/aapt2" compile --dir android/res -o "$build/resources.zip"
"$tools/aapt2" link -I "$sdk" --manifest android/AndroidManifest.xml -A "$build/game" \
    -o "$build/game.apk" "$build/resources.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -Xlint:-options -classpath "$sdk" -d "$build/classes" android/Arcade.java
"$tools/d8" --min-api 26 --lib "$sdk" --output "$build/dex" "$build"/classes/io/github/lobolobo12/wandarcade/*.class
(cd "$build/dex" && zip -q "$build/game.apk" classes.dex)
"$tools/zipalign" -f -p 4 "$build/game.apk" "$build/aligned.apk"
key="${KEYSTORE:-$HOME/.android/debug.keystore}"
if [ -z "${KS_PASS:-}" ]; then
    if [ -n "${KEYSTORE:-}" ]; then echo "Supply KS_PASS for your signing key."; exit 1; fi
    export KS_PASS=android
    if [ ! -f "$key" ]; then
        mkdir -p "$(dirname "$key")"
        keytool -genkeypair -keystore "$key" -storepass:env KS_PASS -keypass:env KS_PASS \
            -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug"
    fi
fi
"$tools/apksigner" sign --ks "$key" --ks-pass env:KS_PASS --out "$build/WandArcade.apk" "$build/aligned.apk"
"$tools/apksigner" verify --verbose "$build/WandArcade.apk"

