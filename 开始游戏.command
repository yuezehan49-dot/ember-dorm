#!/bin/zsh
cd "${0:A:h}"
if [[ ! -d "余烬宿舍.app" ]]; then
  zsh mac/build.zsh || exit 1
fi
open "余烬宿舍.app"
