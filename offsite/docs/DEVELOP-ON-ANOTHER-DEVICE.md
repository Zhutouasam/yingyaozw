# 另一台设备 Agent 接手提示词

## 2026-12-29 更新

当前生产版本为 `20261229-indexability`；拉取 `origin/main` 获取对应源码。请优先阅读 [本次交付、验收与回滚文档](indexability-20261229/README.md)，下方 2026-12-26 及更早内容保留为历史背景。构建需 Node 24+；生产内容库、密钥和证书不在 Git 仓库中。

下面整段可复制给另一台设备的 Agent。新的功能要求由用户随后提供。

```text
请接手荧耀站外官网，只处理 https://www.yingyaozw.com 的官网功能。本次先拉取、核对、安装依赖并运行本地预览，暂不替我设计或修改未提出的功能。

仓库：https://github.com/Zhutouasam/yingyaozw
起点：远程 main。该分支已在 2026-12-26 以当前运行官网代码补齐，请先 git fetch origin 并核对，不使用旧压缩包或旧分支。若用户同时提供本次同步的完整提交 SHA，请确认 HEAD 等于或包含该提交。

新目录直接 clone main；已有目录先检查 remote、分支和工作区，有未提交内容时保留并建立独立 worktree，不 reset、clean 或强推。main 工作区干净且没有本地分叉时可 git pull --ff-only。核对完创建 work/website-changes（或不冲突的新工作分支）。

先读 PROJECT_HANDOFF.md、offsite/docs/CURRENT-PRODUCTION.md，再按任务阅读专项文档。真实工程是 offsite/，根目录 src/ 为遗留静态站。技术栈为 Node.js 24+、React、Vite 和 Node 内置 SQLite。先检查 Node 版本，再在 offsite 运行 npm ci --ignore-scripts、npm run build、npm run test:backend、npm start。浏览器打开 http://127.0.0.1:4173；若端口被占用使用空闲的本地端口。

本次只考虑官网；不修改 /admin、/admin1101、其他后台或 Noon 项目。不操作线上服务、不运行历史发布/调价/导入/抓取脚本、不覆盖数据库、不访问生产私密文件。生产独立公开内容库的现有配置需要保留。

生产数据库和凭据不在 Git。新设备的种子报价、联系方式与案例可能与官网不同，不把这种差异误判为旧代码，也不为对齐数字修改生产数据。若后续任务需要完整生产内容，明确说明缺少的私有数据，继续处理不依赖它的代码工作。

完成后告诉我：实际仓库目录、工作分支、完整 SHA、与 origin/main 的关系、构建及测试结果、本地预览地址，确认能够打开首页、报价页和红人库及中英文页面。然后等我提供具体修改需求。未获另行授权前不要推送或发布。
```
