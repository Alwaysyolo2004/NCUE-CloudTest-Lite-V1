#!/bin/sh
# macOS / Linux：在終端機執行 sh start.sh（加 --lan 讓手機也能連）
cd "$(dirname "$0")" && exec python3 server.py "$@"
