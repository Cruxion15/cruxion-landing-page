#!/bin/sh
# The four footer pictures. sh footer.sh <samples> <folder with sharp>
cd "$(dirname "$0")"; for m in "" night; do for k in "2600" "1100 tall"; do set -- "$1" "$2" $k; n=campus-${m:-day}${4:+-tall}; /Applications/Blender.app/Contents/MacOS/Blender -b -P footer.py -- "$PWD/out/$n.png" $3 "$1" $4 $m 2>&1 | grep -E 'Error|line [0-9]'; set -- "$1" "$2"
node -e 'const s=require(process.argv[1]+"/node_modules/sharp");s(process.argv[2]).webp({quality:84,alphaQuality:90,effort:6}).toFile(process.argv[3])' "$2" "$PWD/out/$n.png" "../public/room/$n.webp"; done; done; echo done
