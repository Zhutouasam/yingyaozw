# 官网中英文切换

## 方案与范围

官网采用本地双语词典，不新增 npm 依赖，也不调用第三方翻译服务。
调研来源：

- https://github.com/i18next/react-i18next ：成熟的 React 国际化方案，适合进一步扩展语种、翻译管理。
- https://github.com/formatjs/formatjs ：React Intl 与 ICU 消息格式，适合复杂复数、日期和数字格式。

本站目前只需中英文，并已有 React/Vite 预渲染，使用 `t()`、`format()` 和显式维护的英文文案即可满足当前交互。
如果后续增加更多语种或翻译协作平台，可将这层封装迁移到 i18next。

已覆盖：首页与画法几何合作方案、导航、报价界面、详情与询价单操作、导出字段、微信联系、客户反馈控件、四个服务说明页、24 条买家问答。
后台管理界面保持原有语言。后台录入的渠道原名、自由文本说明、客户截图与未知内容保持原文；不转换报价金额和币种。

## 链接与偏好

- 中文：`/`，也接受 `/?lang=zh`。
- 英文：`/?lang=en`。
- 示例：`/quote?category=us&lang=en#catalog`。
- 切换保留当前页面、分类参数和锚点，使用页面导航刷新。
- 当前浏览器使用 `yingyao-language` 保存语言偏好，URL 中的明确选择优先。
- localStorage 被禁用时，显式 URL 和切换链接仍然可用。
- 询价单继续使用原有存储键，切换语言后可继续使用。

## 文案维护

- 公共逻辑：`shared/language.mjs`。
- 固定文案：`shared/translations/en-*.mjs`，中文原文为键。
- 模板：`format('查看 {{0}} 详情', [name])`；插值原值不作为 HTML 执行。
- 买家问答：`shared/translations/buyer-qa-en.mjs`，与中文 P01–P24 一一对应。
- 新增中文固定文案时，同时维护英文词条；未知词条回退原文。
- 不通过 DOM 替换翻译，避免破坏 React 状态及原始价格数据。

## 构建与本地运行

```bash
cd offsite
npm ci
PUBLIC_ORIGIN=https://www.yingyaozw.com npm run build
npm run test:backend
HOST=127.0.0.1 PORT=4173 PRICING_DB_PATH=/path/to/local/pricing.sqlite npm start
```

构建会生成 `home.en.html`、`quote.en.html`、服务和问答的 `index.en.html`。
Node 生产服务器按 `lang=en` 选择英文预渲染文件；英文正文无需 JavaScript 即可读取。
同时维护英文页面标题、描述、canonical、hreflang、结构化数据语言和 sitemap。
Vite 开发模式适合调试 React 页面；静态服务页及问答应使用生产构建配合 `npm start` 验证。

`dist/` 新文件受现有 ignore 规则影响。部署必须重新构建或整体同步完整 dist，不能只复制 Git diff 中已跟踪的文件；新语言资源和新哈希资源均需包含。
英文路由还需要同步 `server/index.mjs` 及相关源码，按照原部署流程切换并重启 Node 服务。
本次本地修改不代表服务器已经发布。

## 验证

- `server/language.test.mjs`：文案回退、插值、链接保留、七个双语生产路由、canonical/hreflang、结构化数据、24 条英文问答、无效语言回退。
- 原有后端、首页、GEO 与问答回归继续运行。
- 浏览器交互：切换/刷新/跨页、分类与锚点、询价单及导出、详情、静态页面语言偏好、手机分类入口、图片灯箱与微信联系。
- 独立内存数据库用于本地 QA，不连接生产数据。
