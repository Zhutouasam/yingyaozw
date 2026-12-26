# 后台独立工作空间

官网 `/`、`/quote` 和公开 API 从 `PUBLIC_CONTENT_DB_PATH` 指定的 SQLite 内容快照只读加载；`/admin` 的资源、目录、板块、品牌资料、案例图片、客户需求和账号会话保存在 `PRICING_DB_PATH`。后台保存、启用、停用或删除均不会更新官网内容。

首次隔离时，先一致性备份原数据库，再运行：

```bash
PRICING_DB_PATH=/opt/yingyao-offsite/data/pricing.sqlite \
PUBLIC_CONTENT_DB_PATH=/opt/yingyao-offsite/data/public-content.sqlite \
node scripts/freeze-public-content.mjs
```

该命令生成切换时官网内容快照，移除账号、会话、需求与限流记录，并设为只读文件。已有文件时拒绝覆盖。应用以 SQLite 只读连接打开快照；文件缺失或与后台数据库相同时拒绝启动。重启和部署不会刷新快照。生产服务必须始终保留 `PUBLIC_CONTENT_DB_PATH` 环境变量，不能省略后切回历史共用数据模式。

后台案例预览使用需登录的 `/api/admin/case-images/:id`。官网 `/api/case-images/:id` 与 `/api/wechat-qr` 始终读取官网快照，即使访客已登录后台也不会读取内部修改。官网需求提交仍写入后台客户需求，选择的渠道价格由官网快照解析。

后台栏目为“资源台账”“服务目录”“业务板块”“品牌资料”“客户需求”“账户设置”，品牌副标题为“运营工作台”。资源状态为启用、草稿、停用和回收站。

验收：`npm run test:backend` 包含目录/资源/品牌/图片隔离、询价价格来源、持久化、快照不可覆盖与错误配置阻止启动的集成测试。上线后比对 `/api/catalog` 和 `/api/home` 与切换前内容，并以独立测试库完成后台保存与浏览器验收。
