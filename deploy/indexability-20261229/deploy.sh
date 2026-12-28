#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" != "--confirmed-url-map" ]]; then
  echo '先由负责人确认 URL-REDIRECT-MAP.md，再传入 --confirmed-url-map。' >&2
  exit 2
fi
candidate=/opt/yingyao-offsite/releases/20261229-indexability
audit=/opt/yingyao-audit
nginx_live=/opt/yingyao-static/nginx/default.conf
previous=$(readlink -f /opt/yingyao-offsite/current)
backup=/opt/yingyao-backups/indexability-$(date +%Y%m%d-%H%M%S)
mkdir -m 700 "$backup"
printf '%s\n' "$previous" > "$backup/previous-release.txt"
cp "$nginx_live" "$backup/nginx-before.conf"
cp "$audit/nginx-candidate.conf" "$backup/nginx-candidate.conf"
# Reject a stale candidate if the current comprehensive admin or Noon routing has moved.
python3 - "$nginx_live" "$audit/nginx-candidate.conf" <<'CHECK'
import re,sys
from pathlib import Path
live,candidate=[Path(p).read_text() for p in sys.argv[1:]]
for pattern in [r'set \$admin_backend [^;]+;',r'proxy_pass http://yingyao-noon-app:[0-9]+;']:
 assert re.findall(pattern,live)==re.findall(pattern,candidate), 'Current admin/Noon routing differs from reviewed candidate'
CHECK
# Preserve existing hashed resources for visitors who already have an older document open.
cp -an "$previous/dist/assets/." "$candidate/dist/assets/"
rollback_on_error() {
  trap - ERR
  bash "$audit/rollback.sh" "$backup"
}
trap rollback_on_error ERR
ln -s "$candidate" /opt/yingyao-offsite/.current-indexability-next
mv -Tf /opt/yingyao-offsite/.current-indexability-next /opt/yingyao-offsite/current
systemctl restart yingyao-offsite
python3 - <<'READY'
import time, urllib.request
for attempt in range(80):
 try:
  with urllib.request.urlopen('http://172.18.0.1:4173/', timeout=2) as response:
   if response.status == 200: break
 except OSError:
  if attempt == 79: raise
  time.sleep(0.25)
else: raise RuntimeError('Public website did not become ready')
READY
cat "$audit/nginx-candidate.conf" > "$nginx_live"
docker exec yingyao-static nginx -t
docker exec yingyao-static nginx -s reload
python3 "$audit/acceptance.py" --base https://www.yingyaozw.com --phase live
curl --fail --silent --show-error --location https://www.yingyaozw.com/admin1101 --output /dev/null
trap - ERR
printf '%s\n' "$backup" > "$audit/last-deployment-backup.txt"
printf 'Published public website. Rollback backup: %s\n' "$backup"
