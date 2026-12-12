#!/usr/bin/env bash
# Download a Google Drive file into <project>/raw/ by file id.
# Works when the file is shared "anyone with the link" or with the account the network can reach.
# usage: fetch_drive.sh <project> <file_id> <file_name>
set -e
mkdir -p "$1/raw"
out="$1/raw/$3"
[ -s "$out" ] && { echo "already there: $out"; exit 0; }
curl -fL --retry 4 -o "$out" "https://drive.usercontent.google.com/download?id=$2&export=download&confirm=t"
head -c 512 "$out" | grep -qi "<html" && { rm -f "$out"; echo "Drive returned a web page, not the video: set sharing to 'Anyone with the link' or download it by hand into $1/raw/"; exit 1; }
ls -lh "$out"
