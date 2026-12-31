#!/bin/bash
# Ouvre l'app dans un simulateur d'iPhone et garde des captures dans essai/ : essai-iphone.sh App.app
cd "$(dirname "$0")/.."; mkdir -p essai
# max SECONDES commande… : arrête une commande bloquée
max(){ local s=$1; shift; perl -e 'alarm shift; exec @ARGV' "$s" "$@"; local r=$?; echo "$(date +%T) code $r : ${*:1:4}"; return $r; }
sw_vers; sysctl -n hw.memsize hw.ncpu; max 60 xcrun simctl list runtimes
max 60 xcrun simctl list devices available
ID=$(max 60 xcrun simctl list devices available -j 2>/dev/null | sed '/ code [0-9]* : /d' | python3 -c 'import json,sys;print([d["udid"] for k,v in json.load(sys.stdin)["devices"].items() if "iOS" in k for d in v if d["name"].startswith("iPhone")][0])')
echo "simulateur $ID"
max 60 xcrun simctl boot "$ID"
max 300 xcrun simctl bootstatus "$ID" || { ps aux -m | head -15; exit 1; }
max 120 xcrun simctl install "$ID" "$1" || exit 1
sleep 60 # le simulateur est très lent juste après son démarrage
max 240 xcrun simctl launch "$ID" com.robgames.mobile || max 120 xcrun simctl launch "$ID" com.robgames.mobile
for n in 1 2 3; do sleep 30; max 60 xcrun simctl io "$ID" screenshot essai/$n-accueil.png; done
xcrun simctl spawn "$ID" launchctl list | grep com.robgames.mobile; R=$?
max 60 xcrun simctl spawn "$ID" log show --last 6m --style compact --predicate 'process == "App"' | grep -iE "error|fault|capacitor|crash" | tail -60
max 60 xcrun simctl shutdown "$ID"; exit $R
