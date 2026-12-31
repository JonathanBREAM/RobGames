#!/bin/bash
# Ouvre l'app dans un simulateur d'iPhone et garde des captures dans essai/.
set -e; cd "$(dirname "$0")/.."; mkdir -p essai
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS Simulator' -derivedDataPath build CODE_SIGNING_ALLOWED=NO ARCHS=arm64 -quiet build
echo "$(date +%T) construit"
ID=$(xcrun simctl list devices available -j | python3 -c 'import json,sys;print(next(d["udid"] for k,v in json.load(sys.stdin)["devices"].items() if "iOS" in k for d in v if d["name"].startswith("iPhone")))')
xcrun simctl bootstatus "$ID" -b >/dev/null; echo "$(date +%T) démarré"
xcrun simctl install "$ID" build/Build/Products/Release-iphonesimulator/App.app
xcrun simctl launch "$ID" com.robgames.mobile
sleep 25; xcrun simctl io "$ID" screenshot essai/1-accueil.png
xcrun simctl spawn "$ID" launchctl list | grep com.robgames.mobile
xcrun simctl shutdown "$ID"
