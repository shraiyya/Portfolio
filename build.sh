#!/bin/sh
set -eu
npm run build
mkdir -p dist/src
cp index.html portfolio.css cube.css world.js NOTICE.txt package*.json body.woff2 display.woff2 dist/
cp src/islands.js dist/src/

if [ -d demos ]; then cp -R demos dist/; fi
