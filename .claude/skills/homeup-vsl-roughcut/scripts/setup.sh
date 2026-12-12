#!/usr/bin/env bash
# One-time setup check. Safe to re-run.
set -e
command -v ffmpeg >/dev/null || { echo "Install ffmpeg first: macOS 'brew install ffmpeg', Windows 'winget install ffmpeg', Linux 'apt install ffmpeg'"; exit 1; }
python3 -c "import faster_whisper" 2>/dev/null || python3 -m pip install -q faster-whisper numpy
python3 -c "import numpy, faster_whisper; print('ready: ffmpeg + faster-whisper')"
