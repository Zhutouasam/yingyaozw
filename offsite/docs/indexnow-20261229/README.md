# 荧耀站外 IndexNow 接入交付

上线并验收完成：2026-12-29T08:54:36.016505+00:00（UTC）。首次真实响应：2026-12-29T16:52:12.688000+08:00（北京时间）。

## Key 与首次提交

- 随机生成 32 位十六进制 key：`ccc7b950d47b47d79c4c9c8c71136b18`（符合 8–128 位和允许字符要求）。这是公开的域名所有权凭证。
- 根目录文件：https://www.yingyaozw.com/ccc7b950d47b47d79c4c9c8c71136b18.txt，直接 **HTTP 200**，`text/plain; charset=utf-8`，内容只有 key 加一个换行。
- `GET`、`HEAD`、`?lang=en`、`?lang=zh` 及其他语言参数均直接 200，无 Location 跳转。源码 `public/` 与部署产物 `dist/` 均有物理文件，独立精确路径优先处理，不经过页面语言规范化。
- 首次提交由本次**部署完成后自动触发**：`POST https://api.indexnow.org/indexnow`，返回 **HTTP 202**，响应体为空。
- 原始 JSON 请求与响应：[first-request.json](first-request.json)、[first-response.json](first-response.json)。host、key、keyLocation 和 urlList 与要求一致。

本次提交的 16 条 URL 与当时线上 sitemap 的 loc 顺序和值完全相同；每条均已在线核验直接 200：

```text
https://www.yingyaozw.com/
https://www.yingyaozw.com/?lang=en
https://www.yingyaozw.com/quote/
https://www.yingyaozw.com/quote/?lang=en
https://www.yingyaozw.com/creators/
https://www.yingyaozw.com/creators/?lang=en
https://www.yingyaozw.com/buyer-qa/
https://www.yingyaozw.com/buyer-qa/?lang=en
https://www.yingyaozw.com/services/amazon-offsite/
https://www.yingyaozw.com/services/amazon-offsite/?lang=en
https://www.yingyaozw.com/services/facebook-groups/
https://www.yingyaozw.com/services/facebook-groups/?lang=en
https://www.yingyaozw.com/services/influencer-video/
https://www.yingyaozw.com/services/influencer-video/?lang=en
https://www.yingyaozw.com/services/pr-media/
https://www.yingyaozw.com/services/pr-media/?lang=en
```

## 自动触发与去重

生产通过 systemd drop-in 设置 `INDEXNOW_ENABLED=true`、`INDEXNOW_STATE_DIR=/opt/yingyao-offsite/data/indexnow`。网站开始监听后触发部署检查；Node 文件事件监听递归观察实际 `dist/`，并只观察官网公开内容数据库及 WAL 的变更。保留后台隔离规则，不把后台草稿、账号/会话或未发布内容的保存当成官网发布。

事件发生后合并等待 3 秒，读取**实时线上 sitemap**，取其全部公开规范 URL；保留 `?lang=en` 和尾斜杠，拒绝后台/API、旧 HTML/无尾斜杠地址、其他主机和非公开参数。当前 16 条，未来以实际 sitemap 的公开 loc 为准，不维护另一份硬编码 URL 表。

比较所有公开页面响应及 `/api/catalog`、`/api/home` 的内容指纹；API 只用于判断公开内容是否改变，**不在提交清单中**。只有与上次成功通知不同才 POST；空转重启、重复事件、仅 lastmod 变化、未发布的后台变化均不重复通知。并发锁防止部署事件与手动命令重叠。没有 cron、定时刷新、轮询提交或定期重发。

提交在监听成功后异步执行，每次网络请求有超时。只认 200/202 为成功并原子记录状态；其他状态、超时及异常只记日志，不抛回网站启动/请求处理，不阻断部署和访问。失败不覆盖上次成功指纹，下次真实事件或人工操作可再次检查。

## 手动一键提交

在官网服务器以 root（或有相应权限的 www-data）执行：

```bash
yingyao-indexnow
```

检查而不 POST：

```bash
yingyao-indexnow --dry-run
```

命令位置 `/usr/local/bin/yingyao-indexnow`，实际脚本 `/opt/yingyao-offsite/current/scripts/indexnow.mjs`。root 执行会自动以 www-data 运行，并共享生产去重状态。内容无变化时输出 `skipped: unchanged`；不会通过手动命令重复刷同一批 URL。若提交失败，结果为 `ok: false`，详情在日志，按需求不使部署失败。

源码也提供 `npm run indexnow:submit` 与 `npm run indexnow:submit -- --dry-run`。开发环境默认关闭自动通知；操作生产需共享上述 `INDEXNOW_STATE_DIR`，推荐直接使用已安装的一键命令。

## 验收与保护范围

- 后端完整测试 **63/63 通过**，其中新增 IndexNow 测试 **9/9**：200/202、400/403/422/429/500 与网络异常、key/页面不可达、去重、并发、公开文件/数据库事件和语言参数。
- 线上 **16/16 页面直接 HTTP 200**，且 HTML 字节与接入前相同，因此 canonical/hreflang 未变化。
- sitemap.xml、robots.txt、llms.txt、page-history、Google/Bing 验证文件及所有其他原有 public/dist/shared 文件字节未变；原 server 文件只增加 IndexNow 入口和启动通知，不改既有规范化逻辑。
- Nginx/301 配置字节未变，6 组原跳转的状态与 Location 均与接入前一致。
- 手动命令在内容不变时跳过；在线对新增 key 文件制造一次同字节文件事件，监听器成功触发检查并跳过。验收结束累计实际 POST **1 次**，未为验收重复提交。
- 服务 active/running，NRestarts=0。未写业务数据、未更改后台/Noon 代理、未变动 Google/Bing 验证文件。
- 原 Google HTML 验证文件 URL 在本次接入前即为 404，验收确认状态及响应体保持原样；本次遵守范围未修复其既有路由。Bing XML 验证文件继续 200。
- 验收证据：[acceptance.json](acceptance.json)。服务器完整证据与日志位于 `/opt/yingyao-indexnow/`。

## 维护与后续发布

当前 release：`/opt/yingyao-offsite/releases/20261229-indexnow`；前一版：`/opt/yingyao-offsite/releases/20261229-indexability`。现有页面构建产物原样复制，只增加 key 文件，未重建或刷新 sitemap/lastmod。

源码工作区：`/opt/yingyao-github-publish-20261229`，IndexNow 源码、部署配置和验收记录均随本次变更纳入版本管理。后续发布应包含本任务源码（尤其 public key、shared 配置、server 模块和入口改动），正常 Vite 构建会复制 public key。保持 systemd 的两个环境变量；若新机器安装，用仓库 `deploy/indexnow-20261229/install-runtime.sh` 安装运行配置和手动命令，再按正常官网发布流程启动。

持久化证据：

- `/opt/yingyao-offsite/data/indexnow/events.jsonl`：事件、跳过原因与失败日志。
- `/opt/yingyao-offsite/data/indexnow/submissions.jsonl`：实际 HTTP POST 的请求/响应记录。
- 同目录 `last-success.json`：最近成功内容指纹；`last-request.json`、`last-response.json`：最近一次请求/响应。
- 自动通知的控制台日志也进入 `journalctl -u yingyao-offsite.service`。不删除状态目录，以免丢失去重历史。

回滚脚本（保留证据和业务库，不执行）：

```bash
bash /opt/yingyao-backups/indexnow-20261229-165104/rollback.sh
```
