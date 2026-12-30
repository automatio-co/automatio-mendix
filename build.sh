#!/bin/bash
# build.sh <Mendix version>: makes an empty app, builds the module in it and packs dist/AutomatioConnector.mpk
set -euo pipefail
cd "$(dirname "$0")"
mxcli new Build --version "$1" --theme none --layout none --skip-build --output-dir "$PWD/build"
mxcli exec module.mdl -p build/*.mpr
cp LICENSE build/themesource/automatioconnector/license.txt
mxcli marketplace package AutomatioConnector -p build/*.mpr -o dist
