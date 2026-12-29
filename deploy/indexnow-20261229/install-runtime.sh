#!/usr/bin/env bash
set -euo pipefail
if [[ "$(id -u)" -ne 0 ]]; then
  echo 'Run this installer as root on the production website host.' >&2
  exit 2
fi
indexnow_deploy_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
install -d -o www-data -g www-data -m 700 /opt/yingyao-offsite/data/indexnow
install -d -m 755 /etc/systemd/system/yingyao-offsite.service.d
install -m 644 "$indexnow_deploy_dir/30-indexnow.conf" /etc/systemd/system/yingyao-offsite.service.d/30-indexnow.conf
install -m 755 "$indexnow_deploy_dir/yingyao-indexnow" /usr/local/bin/yingyao-indexnow
systemctl daemon-reload
echo 'IndexNow runtime installed. Activate with the normal website release/restart after code is ready.'
