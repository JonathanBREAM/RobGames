#!/bin/bash
# Ouvre l'app dans un simulateur d'iPhone et garde des captures dans essai/.
cd "$(dirname "$0")/.."; mkdir -p essai
# max SECONDES commande… : arrête une commande bloquée
max(){ local s=$1; shift; perl -e 'alarm shift; exec @ARGV' "$s" "$@"; local r=$?; echo "$(date +%T) code $r : ${*:1:4}"; return $r; }
sw_vers; sysctl -n hw.memsize hw.ncpu; max 60 xcrun simctl list runtimes
max 400 xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS Simulator' -derivedDataPath build CODE_SIGNING_ALLOWED=NO ARCHS=arm64 -quiet build || exit 1
max 60 xcrun simctl list devices available
ID=$(max 60 xcrun simctl list devices available -j 2>/dev/null | sed '/ code [0-9]* : /d' | python3 -c 'import json,sys;print([d["udid"] for k,v in json.load(sys.stdin)["devices"].items() if "iOS" in k for d in v if d["name"].startswith("iPhone")][0])')
echo "simulateur $ID"
max 60 xcrun simctl boot "$ID"
max 300 xcrun simctl bootstatus "$ID" || { ps aux -m | head -15; exit 1; }
max 120 xcrun simctl install "$ID" build/Build/Products/Release-iphonesimulator/App.app || exit 1
max 90 xcrun simctl launch "$ID" com.robgames.mobile || exit 1
for n in 1 2; do sleep 25; max 60 xcrun simctl io "$ID" screenshot essai/$n-accueil.png; done
xcrun simctl spawn "$ID" launchctl list | grep com.robgames.mobile; R=$?
max 60 xcrun simctl shutdown "$ID"; exit $R
