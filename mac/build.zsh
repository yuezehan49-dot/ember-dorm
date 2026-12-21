#!/bin/zsh
set -eu
cd "${0:A:h:h}"
node build-standalone.cjs
app="余烬宿舍.app"
dest="$app/Contents"
mkdir -p "$dest/MacOS" "$dest/Resources"
cp mac/Info.plist "$dest/Info.plist"
cp 余烬宿舍.html "$dest/Resources/game.html"
node mac/icon.cjs "$dest/Resources/Ember.icns"
clang -fobjc-arc -O2 -arch arm64 -mmacosx-version-min=12.0 mac/main.m -framework Cocoa -framework WebKit -o "$dest/MacOS/EmberDorm"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
