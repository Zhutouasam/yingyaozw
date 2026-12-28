#!/usr/bin/env bash
set -euo pipefail
backup=${1:?请提供部署脚本输出的备份目录}
previous=$(cat "$backup/previous-release.txt")
test -d "$previous/dist"
rendered=$(mktemp /opt/yingyao-audit/.rollback-nginx-XXXXXX)
trap 'rm -f "$rendered"' EXIT
# Roll back website changes while preserving any more recent admin/Noon deployment.
python3 /opt/yingyao-audit/render-rollback-nginx.py "$backup/nginx-before.conf" /opt/yingyao-static/nginx/default.conf "$rendered"
ln -s "$previous" /opt/yingyao-offsite/.current-indexability-rollback
mv -Tf /opt/yingyao-offsite/.current-indexability-rollback /opt/yingyao-offsite/current
cat "$rendered" > /opt/yingyao-static/nginx/default.conf
systemctl restart yingyao-offsite
docker exec yingyao-static nginx -t
docker exec yingyao-static nginx -s reload
curl --fail --silent --show-error https://www.yingyaozw.com/ --output /dev/null
printf 'Restored public website, preserving current admin/Noon routing: %s\n' "$previous"
