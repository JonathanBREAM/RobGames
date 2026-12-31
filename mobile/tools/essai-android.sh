#!/bin/bash
# Ouvre l'APK dans un émulateur, touche quelques boutons et garde des captures dans essai/.
set -e; cd "$(dirname "$0")/.."; mkdir -p essai
S=${ANDROID_HOME:?}; T=$(ls -d $S/build-tools/* | sort -V | tail -1); API=36; IMG="system-images;android-$API;google_apis;x86_64"
SDK=$S/cmdline-tools/latest/bin
export ANDROID_AVD_HOME=${RUNNER_TEMP:-/tmp}/avd; mkdir -p "$ANDROID_AVD_HOME"
yes 2>/dev/null | $SDK/sdkmanager --licenses >/dev/null
$SDK/sdkmanager --install "$IMG" emulator platform-tools >/dev/null
echo no | $SDK/avdmanager create avd -n essai -k "$IMG" -d pixel_7 --force
$S/emulator/emulator -avd essai -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect >essai/emulateur.txt 2>&1 &
export PATH=$S/platform-tools:$PATH
timeout 300 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
# signature jetable, seulement pour l'essai
rm -f /tmp/essai.jks; keytool -genkeypair -keystore /tmp/essai.jks -storepass essai123 -alias e -keyalg RSA -validity 9 -dname CN=essai 2>/dev/null
$T/zipalign -f 4 "$1" /tmp/essai.apk; $T/apksigner sign --ks /tmp/essai.jks --ks-pass pass:essai123 /tmp/essai.apk
adb install /tmp/essai.apk
P=com.robgames.mobile
shot(){ sleep "${2:-2}"; adb exec-out screencap -p > "essai/$1.png"; }
voir(){ adb shell uiautomator dump /sdcard/v.xml >/dev/null 2>&1; adb exec-out cat /sdcard/v.xml > /tmp/v.xml; }
# touche l'élément dont le texte commence par $1
touche(){ for i in $(seq 15); do voir; XY=$(python3 -I - "$1" <<'P'
import re,sys,html
for n in re.findall(r"<node [^>]*>",open("/tmp/v.xml",encoding="utf8").read()):
    a=dict(re.findall(r'([\w-]+)="([^"]*)"',n)); t=html.unescape(a.get("text","") or a.get("content-desc",""))
    if t.strip().startswith(sys.argv[1]):
        x,y,X,Y=map(int,re.findall(r"\d+",a["bounds"]))
        if X>x and Y>y: print((x+X)//2,(y+Y)//2); break
P
); [ -n "$XY" ] && { adb shell input tap $XY; echo "touché : $1"; return; }; sleep 2; done; echo "INTROUVABLE : $1"; cp /tmp/v.xml essai/ecran.xml; shot introuvable 0; exit 1; }
trap 'adb logcat -d > essai/journal.txt; adb emu kill >/dev/null 2>&1 || true' EXIT
adb logcat -c; adb shell am start -W -n $P/.MainActivity
sleep 12; touche "Got it" # message d'Android au premier plein écran
shot 1-accueil
sleep 4; touche "Combat local"; touche "Duel"; touche "Combattre"; shot 2-combat 12
adb shell input keyevent BACK; shot 3-pause 5
touche "Menu principal"; sleep 4
touche "Multijoueur"; touche "Partie rapide"; shot 4-multi 15
adb shell input keyevent BACK; sleep 4; adb shell input keyevent BACK; sleep 4
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; shot 5-paysage 15
adb shell settings put system user_rotation 0; sleep 6
adb shell input keyevent BACK; sleep 2
adb shell dumpsys activity activities | grep -m1 -i topResumed
adb shell dumpsys activity activities | grep -m1 -i topResumed | grep -q $P && { echo "Retour depuis l'accueil : l'app devrait se réduire"; exit 1; }
adb shell am start -W -n $P/.MainActivity; shot 6-reprise 4
adb shell pidof $P
! adb logcat -d | grep -E "FATAL EXCEPTION|Capacitor/Console.*(Uncaught|Unhandled)"
