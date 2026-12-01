#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "$0")/.."
destination="${1:-/var/www/html/beanmotion}"
sudo install -d -m 755 -- "$destination"
sudo rsync -rt --checksum --delay-updates --chmod=D755,F644 -- \
  index.html lab.html ./*.css ./*.js assets classroom "$destination/"
