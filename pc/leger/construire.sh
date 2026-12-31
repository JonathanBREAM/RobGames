#!/bin/bash
# Version légère : part de ../src/app préparé par « npm run jeu ». Demande Go et zip.
set -e; cd "$(dirname "$0")"
rm -rf app && cp -r ../src/app app && cp pont.js app/pont.js
CSP="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob: ws://wails.localhost wss:; object-src 'none'; base-uri 'none'; form-action 'none'"
grep -q '<script src="pc.js"></script>' app/index.html
sed -i 's#<script src="pc.js"></script>#<style>\#salinv{display:none!important}</style>\n<script src="pont.js"></script>\n<script src="pc.js"></script>#' app/index.html
sed -i "0,/<meta charset=\"utf-8\">/s##<meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"$CSP\">#" app/index.html
grep -q Content-Security-Policy app/index.html
V=$(node -p 'require("../package.json").version')
go run github.com/tc-hib/go-winres@v0.3.3 simply --arch amd64 --icon app/icone-512.png --manifest gui --product-version $V --file-version $V --product-name "Rob'Games" --file-description "Rob'Games" --original-filename RobGames.exe
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -tags desktop,production -ldflags "-s -w -H windowsgui" -o ../dist/leger/RobGames.exe .
cd ../dist/leger && rm -f ../RobGames-leger.zip && zip -q9 ../RobGames-leger.zip RobGames.exe && ls -la . ../RobGames-leger.zip
