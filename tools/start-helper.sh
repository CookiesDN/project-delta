#!/bin/sh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then echo "Node.js is needed to run the helper: https://nodejs.org"; exit 1; fi
exec node delta-helper.mjs
