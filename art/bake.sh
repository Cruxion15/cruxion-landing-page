#!/bin/sh
# Light for both moods. sh bake.sh <samples> <folder with sharp and gltf-transform>
cd "$(dirname "$0")"; B=/Applications/Blender.app/Contents/MacOS/Blender
for m in night day; do $B -b out/room.blend -P bake.py -- $m env 2>&1 | grep -E 'ENV|Error|line'; $B -b out/room.blend -P bake.py -- $m $1 2>&1 | grep -E 'BAKED|Error|line'; done; node web.cjs "$2"; echo done
