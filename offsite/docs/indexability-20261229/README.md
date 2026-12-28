# 2026-12-29 生产发布与索引结构优化

官网已发布到 `/opt/yingyao-offsite/releases/20261229-indexability`。源码位于仓库 `offsite/`，保持原有 Vite/React 预渲染和 Node 服务架构。此目录保留审计、生产验收、跳转表和官方测试失败证据。

- [完整交付与部署/回滚报告](DELIVERY.md)
- [修改前逐条审计](AUDIT-BEFORE.md)
- [已上线的规范网址和语言版本验收表](live-ACCEPTANCE.md)
- [已确认并启用的旧→新 301 对照表](URL-REDIRECT-MAP.md)
- [GSC 与 Google 官方测试后续清单](GSC-NEXT-STEPS.md)
- [运维脚本快照](../../../deploy/indexability-20261229/)

生产检查 350 项通过，0 失败；公网跳转 72 组通过，0 失败。当前 Google 官方 PageSpeed/Rich Results 尚未取得可用结果，不能把本地结构化数据检查当作官方验证通过。企业邮箱解析仍待选择服务商。

运维脚本保留服务器 `/opt/yingyao-audit` 路径；复用前需将脚本及其依赖、报告目录安装到相应路径，并阅读交付报告。不要在其他机器直接执行，也不要将参考 Nginx 配置盲目覆盖到后来更新的后台上。`deploy.sh` 会校验当前后台/Noon 目标，`rollback.sh` 会保留回滚时最新的后台/Noon 目标。

提交仅包含源码、公开静态素材、配置参考和交付记录。生产数据库、客户需求、会话、备份 SQL、证书和环境密钥不随仓库分发。数据库内容更新与源码发布分别维护。

仓库沿用现有 main 对 `offsite/dist/` 的跟踪方式，同步本次生产的公开构建产物，保留现有发布习惯。它们来自已上线目录，仍以源码构建为维护入口；不要只手改 dist。`node_modules`、数据库、证书和密钥不提交。
