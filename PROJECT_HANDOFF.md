# 荧耀站外官网：项目说明与 Agent 交接主文档

## 2026-12-29 恢复首页原品牌口号

- 首页首屏恢复原有两行：`让好产品，` / `被更多人看见。`；英文恢复 `Great products.` / `A wider audience.`，保持原样式和换行。不得为 SEO 关键词或品牌名替换这一品牌口号。
- 原因：`723430d` 的索引/品牌信息优化修改了首页 H1。此次仅恢复首屏文案，保留现有搜索元信息、canonical/hreflang、sitemap/lastmod、301、robots/llms、验证文件及 IndexNow。
- 已上线 `20261229-home-hero-restored`；63 项后端测试、线上双语四档宽度 8 组浏览器验证通过。此次真实内容更新自动通知 IndexNow，16 条 URL 返回 200。

## 2026-12-29 IndexNow 通知接入（官网线上已启用）

- 已上线 `/opt/yingyao-offsite/releases/20261229-indexnow`；[IndexNow 交付与验收](offsite/docs/indexnow-20261229/README.md)。首次部署事件 POST 官方接口返回 202，当前 sitemap 16 条全部提交并在线 200。
- 公开 key `ccc7b950d47b47d79c4c9c8c71136b18`；根目录 key 文件直接 200，不经过语言/页面跳转。部署完成和真实公开内容变更触发；内容指纹去重，无定时刷提交。
- 生产手动命令 `yingyao-indexnow`，持久化状态 `/opt/yingyao-offsite/data/indexnow`。保持 `INDEXNOW_ENABLED=true` 和 `INDEXNOW_STATE_DIR`；后续发布保留模块与 public key。
- 本次现有 HTML、canonical/hreflang、sitemap/lastmod、301、robots/llms 和验证文件保持不变。IndexNow 源码、部署配置与验收记录均纳入本次版本管理。

## 2026-12-29 当前生产与主分支同步（优先于历史记录）

- 官网已发布索引与品牌信息优化版本 `20261229-indexability`，统一 HTTPS + www + 页面尾斜杠；保留真实中英文 `?lang=en` 及互指 hreflang。
- 本次同步以实际生产源码为准，保留既有 main 历史。品牌：深圳市荧耀科技有限公司旗下荧耀站外，专注全电商平台站外推广；公开邮箱 milo@yingyaozw.com，微信 zane_air666。
- [本次交付与生产验收](offsite/docs/indexability-20261229/README.md)。Google 官方 PageSpeed/富媒体验证仍待取得实际结果，未承诺收录或引用效果。
- 当前综合后台为独立部署的 `533d4257`，含 Noon 与站外推广管理；其镜像和数据库由后台项目维护，官网发布须保留当前代理目标。
- 页面内容 lastmod 历史在 `offsite/shared/page-history.json`，内容未变时不可人为刷新。旧入口按已确认的 301 表保留，不能删除后改为 404。

## 2026-12-26 当前主分支基线（优先于下方历史记录）

- 已在官网服务器核实当前运行 release，并将其官网工程补齐到 GitHub main；同步起点为原 main `c31db6a787d7a72c74d4c8ef38480e2713c0d663`，保留既有历史。
- 当前事实与本地开发入口：[CURRENT-PRODUCTION.md](offsite/docs/CURRENT-PRODUCTION.md)；另一台设备提示词：[DEVELOP-ON-ANOTHER-DEVICE.md](offsite/docs/DEVELOP-ON-ANOTHER-DEVICE.md)。
- 本轮只同步官网代码与开发交接，不重新部署，不新增后台改动，不写生产业务数据。共享服务逻辑保留运行版本；后续部署须保留官网独立公开内容库配置。
- 线上文件校验记录：[production-baseline-20261226.json](offsite/docs/production-baseline-20261226.json)。账号、会话、客户需求、SQLite、证书和环境密钥不进入 Git。
- 下方“服务器尚未执行发布”“维护日期2026-12-14”等均为历史记录；本地第一次运行的种子数据不等于官网真实内容，不能为数量对齐覆盖生产数据。


## 2026-12-14 最新交付入口（优先于下方历史记录）

- 本轮功能提交：`46617b9284bcd35b19e7b86f012cae10965d241e`，已推送GitHub main并核对远端；统一1401条红人展示、去除客户来源区分、优化双语预算控件。
- 最新部署提示词：[DEPLOY-CREATORS-20261214.md](offsite/docs/DEPLOY-CREATORS-20261214.md)，已更新1401条/22类/757张头像及3人对比、预算与旧URL验收要求。部署目标为包含本节文档的最新origin/main，并必须包含上述功能提交。
- 本轮文档同步不改变应用行为；功能验证记录为48项测试、正式构建、双语浏览器验证与隐私审计。服务器尚未执行本次发布，部署agent必须按实际环境重新验证，不复用本地结果宣称上线。
- 下方早期422条/21类、来源筛选和移动端来源预算折叠面板属于历史记录，当前界面规则以本节及文末“统一红人目录与预算控件”为准。


> 维护日期：2026-12-14（Asia/Shanghai）。本文件是后续对话的首读入口。
> GitHub：https://github.com/Zhutouasam/yingyaozw · 正式站：https://www.yingyaozw.com
> 依据：当前仓库源码、既有专项文档、2026-12-14公开HTTP检查。服务器内部配置未在本次登录核实。

## 1. 这是一个什么项目

荧耀站外（YINGYAO OFFSITE）是深圳市荧耀科技有限公司的跨境电商推广服务官网。
面向 Amazon 及其他平台卖家，展示海外社群/Deal网站、创作者视频、PR新闻稿及相关卖家服务。
主要转化路径：了解服务 → 浏览渠道报价 → 查看合作要求 → 加入询价单 → 复制/导出 → 微信沟通。
这不是电商结算系统，不含前台支付流程。在线需求提交入口当前暂停，后端历史需求功能仍保留。

网站同时承担品牌介绍、案例展示、渠道目录、报价查询、后台内容管理及搜索/AI抓取阅读入口。
不得凭空添加销量保证、平台官方合作资质、客户成果、联系方式或版权授权承诺。

## 2. 已确认现状与事实边界

| 项目 | 2026-12-14公开检查结果 |
| --- | --- |
| 中文正式域名 | https://www.yingyaozw.com |
| 英文首页 | `/?lang=en` 返回英文HTML、英文title及 `lang="en"` |
| 公开报价 | `/api/catalog` 返回534项、12个公开分类 |
| 视频公开报价 | ID1098：200起 CNY；ID1109：500 CNY |
| 客户截图 | `/api/home` 返回10项已发布图片记录 |
| 微信二维码 | 首页摘要中有二维码地址；需单独读取图片响应验证是否可解码 |
| 本地Git基线 | 本次开始为main提交42489c8，工作区干净；本轮发布执行fetch核对远程，GitHub发布状态见下方发布记录；服务器状态仍须独立核实 |
| 服务器具体release/SHA | 用户确认已部署；本次未登录服务器，不能据GitHub推断运行SHA |

重要差异：仓库种子是612项、15个可见分类；本地历史预览的视频服务有4项。
生产当前只公开2项视频服务，1099标准20单套餐和1100升级20单套餐未出现在公开API。
不能仅凭API判断它们是缺失、草稿、归档还是分类/记录被隐藏；须在服务器后台或真实数据库核实。
历史2026-12-12比对：线上534项的分类+ID均存在于本地612项中，当时不存在生产项目本地遗漏。
以上数量是快照，不应作为以后强行重置数据库的目标数量。

## 3. 接手前10分钟

1. 阅读本文件、当前会话要求，以及所在仓库的AGENTS规则；以明确任务范围为准。
2. 执行 `git status --short --branch`、`git remote -v`、`git log -5 --oneline`。
3. 获授权同步后fetch，对比HEAD与origin/main；有本地改动先保护，禁止reset/clean抹掉用户工作。
4. 确认改的是活跃的 `offsite/`，不是根目录遗留 `src/`。
5. 判断问题属于源码、构建产物、数据库内容、浏览器本地存储，还是反向代理/运行服务。
6. 若涉及线上，先只读检查正式HTML与公开API；定位服务和数据库后再操作。
7. 最小修改，执行对应验证；明确区分本地完成、GitHub推送、服务器部署与线上验收。

本机常用checkout：`/Users/a1111/Desktop/coding/yingyaozw`。
当前聊天工作目录可能是 `/Users/a1111/Documents/ChatGPT/GEO`，它不等于官网仓库。
不要假设之前的4287预览端口、临时文件或进程仍存在；先检查再使用。

## 4. 系统组成与请求链路

```text
浏览器 → Nginx/HTTPS入口 → Node网站服务
                           ├─ dist：预渲染HTML及哈希JS/CSS
                           └─ /api：内容、报价、认证、图片
                                    └─ SQLite：真实业务数据
React源码 → Vite构建 → 首页SSR预渲染 + 服务页/FAQ静态生成 → dist
```

- Node.js 24+、ES Modules、内置 `node:sqlite`，不需要为本官网另建PostgreSQL。
- React + React DOM + Vite；Lucide图标；Embla轮播；Yet Another React Lightbox图片查看。
- 自定义Node HTTP服务器，无Next.js路由；不要套用Next.js i18n/SSR方案。
- `npm start` 同时提供前台、后台和API，纯静态托管dist无法完整运行。
- 数据库使用WAL、参数化SQL、版本校验和事务。多实例各用独立SQLite会导致数据分裂。
- 根目录Docker/Noon/PostgreSQL配置涉及其他服务，官网任务不默认授权改动它们。

## 5. 目录与修改入口

| 路径 | 职责/何时修改 |
| --- | --- |
| `offsite/src/entry.jsx` | 浏览器页面分发、加载失败、语言偏好 |
| `offsite/src/home.jsx`、`home.css` | 活跃首页结构与布局 |
| `offsite/src/hero-resources.jsx` | 首页资源视觉，不是客户案例证明 |
| `offsite/src/jengu-case.*` | 画法几何合作方案；计划不写成已达成成果 |
| `offsite/src/catalog.jsx`、`catalog.css` | 报价目录、筛选、排序、详情、分页、询价单 |
| `offsite/src/video-package-comparison.*` | 英文视频套餐对比，数据跟随公开目录 |
| `offsite/src/customer-gallery.jsx`、`feedback-lightbox.jsx` | 客户截图轮播/原图 |
| `offsite/src/wechat-contact.jsx`、`wechat-dialog.jsx` | 二维码、复制与保存、咨询弹窗 |
| `offsite/src/admin*.jsx` | 后台报价、首页设置、案例管理 |
| `offsite/src/theme.css`、`site-brand.jsx` | 全站设计变量与品牌标识 |
| `offsite/shared/language.mjs`、`translations/` | 中英文固定文案、链接与插值 |
| `offsite/shared/catalog-english.mjs`、`catalog-en/` | 动态报价目录英文名称、介绍及字段 |
| `offsite/shared/usd-pricing.mjs` | 唯一美元销售定价规则 |
| `offsite/shared/public-content.mjs`、`public-document.mjs` | 服务正文、FAQ与结构化数据 |
| `offsite/scripts/build*.mjs` | Vite、预渲染、双语页面与机器可读内容生成 |
| `offsite/server/index.mjs` | 正式路由、静态资源、英文HTML选择、缓存/压缩 |
| `offsite/server/api.mjs`、`store.mjs` | API、认证、持久化、权限及业务模型 |
| `offsite/public/` | 静态素材和初始化种子，不是生产库镜像 |
| `offsite/dist/` | 构建产物，不能只手改此目录作为源码修复 |
| 根目录 `src/`、`nginx/`、`deploy/` | 遗留网站、共享入口配置、部署参考；分清边界 |

## 6. 页面、布局与交互约定

- 首页：粘性导航 → 产品与渠道主视觉 → 四类服务 → 品牌故事 → 案例/Jengu方案与截图 → 合作流程/微信 → FAQ → 报价引导 → 页脚。
- 报价页：品牌导航、简介、USD说明；英文视频分类有套餐对比；桌面左目录右结果。
- 结果支持跨分类搜索、渠道类型筛选、排序、列表/卡片、每页10项、详情弹窗、询价单抽屉。
- 手机：导航和操作区需换行且可访问，目录通过分类入口打开；不要让语言按钮盖住导航。
- 服务详情与24条买家FAQ是可直接抓取的HTML；不应依赖浏览器执行JS才有业务正文。
- 后台 `/admin` 无公开导航入口，并设置noindex；不要删除仍被使用的后台接口。
- 询价单使用 `yingyao-inquiry-v2` 保存当前浏览器选中ID，切换语言不丢选项；不是服务器订单。
- 截图轮播单行展示，原图按需加载；保留键盘、触摸、Esc关闭和焦点恢复。

## 7. 视觉风格：后续修改须延续

整体是简洁、温暖、专业的B2B服务官网：白底、深灰文字、橙色强调、浅暖灰分隔、大量留白。
以可扫描的信息层级和明确CTA为主，不默认改成深色科技风、霓虹、重玻璃质感或装饰堆砌。

| 设计token | 当前值 |
| --- | --- |
| 主CTA `--yy-orange` | `#c43e14` |
| 品牌强调 `--yy-brand` | `#ef541f` |
| 正文 `--yy-ink` | `#302c29` |
| 次要文字 `--yy-muted` | `#756e67` |
| 分隔 `--yy-line` | `#eae5e0` |
| 浅背景 `--yy-paper` / tint | `#faf8f5` / `#fff0e8` |
| 字体 | 系统无衬线；英文Helvetica Neue；中文PingFang SC等 |

首页容器最大约1200px；卡片轻边框、小圆角，避免阴影喧宾夺主。
改布局优先复用theme变量和现有组件；全局CSS作用域谨慎，导航规则不得误伤language-switch。
断点需检查320、390、768、1440宽度，以及长英文标题、长套餐价格、手机弹窗。
可访问性须保留焦点样式、合理heading、aria标签、真实按钮、减少动画偏好和图片替代文本。

## 8. 数据真相：最容易交接出错的部分

生产报价唯一公开来源是 `/api/catalog`；首页动态内容来自 `/api/home`。
`public/data/snow123-pricing.js` 只在新库首次初始化导入；改种子或运行sync不会覆盖既有生产数据库。
公开数量由分组/分类可见性和记录状态决定；缺少项目先查后台草稿、归档、回收站及父分类。

- SQLite保存报价、分组分类、首页设置、截图及二维码、管理员、会话、历史客户需求。
- 默认本地库：`offsite/server/data/pricing.sqlite`；生产由 `PRICING_DB_PATH` 指定。
- 图片源文件在public不代表首页已发布；首页需要数据库记录和可见状态。
- 用 `:memory:` QA库时截图和二维码为空是正常初始化现象，不说明生产素材丢失。
- 用SQLite backup创建独立预览副本，不能直接覆盖或测试写入生产库。
- 案例导入脚本：`scripts/import-customer-feedback.mjs`；会备份且按标题/品类匹配，但会替换二维码，已有新二维码不可盲目重导。
- 调价脚本：`scripts/update-video-prices.mjs <现有库>` 默认预览，`--apply` 仅更新两条指定视频价格。
- 后台JSON导出不是完整SQLite备份，也没有现成在线JSON恢复流程。
- 真正备份用SQLite一致性备份；运行中只复制主文件可能遗漏WAL。

## 9. 中英文与本土化

`lang=en` 为英文，中文接受默认路径或 `lang=zh`；URL明确选择优先，偏好键为 `yingyao-language`。
内部跳转使用languageHref，切换使用switchLanguageHref，保留分类参数和hash。
首页构建中英文HTML；Node按lang选择对应文件；服务/FAQ静态页也维护语言偏好。

英文目录通过catalogEnglish/englishCatalogRecord转换，中文数据库不修改。
英文列表、详情、过滤、搜索、询价单与导出必须共用模型；不得只翻译首屏。
新增中文后台内容应补齐catalog-en词条，并检查catalogTranslationMissing；通用英文回退不是完成翻译。
不再用正则删含金额句子“解决”中文残留，要保留业务条件并明确额外USD询价。
英文页面用ZH/EN，不输出中文套餐名、单位、默认提示、详情占位或导出字段。

术语：区分seller feedback与product ratings/reviews；FBA/FBM、ASIN、A+ Content、Lightning Deals、Creator Connections按语境使用。
“质保N单”是约定条件下的Repost Threshold，不是guaranteed sales。
“有版权”是需确认范围的usage rights，不代表永久版权转让、无限广告使用或任意剪辑。
原始流量属于来源报告，不能当作保证曝光/去重触达；PR distribution不能称独立编辑背书。
外部Tencent Docs不由本站改写；不得声称外链已翻译或可英语阅读。

## 10. 美元销售价：不要误当纯换汇

实现唯一来源：`shared/usd-pricing.mjs`，汇率快照日期2026-12-12。
1 USD = 6.692041 CNY = 0.926505 EUR；来源 https://open.er-api.com/v6/latest/USD 。
不是实时汇率；后续更新快照必须同步测试、文档和构建。

- 普通价：`ceil(原价换算USD + max(10, USD基价 × 20%))`。
- 数量套餐：先除数量得到单价，加上述加价，再减5%套餐优惠；整数单价向上取整后乘数量。
- 套餐不能比相同数量单买贵；不要把20单中的20换算成金额。
- 明确美金/USD/欧元文字优先于错误的currency元数据；混合币种和复杂附加费不猜测。
- 不可解析显示Request a quote；免费和Unavailable保留状态；列表/排序/导出使用同一结果。
- 200元起→40美元起；500元→90美元；4000元/20单→760美元（38/单）；5000元/20单→900美元（45/单）。
- 后两项只有生产实际公开相应套餐时才显示，不能硬编码卡片制造不存在的公开服务。
- 原始服务条款未明确标准/升级差异，不虚构时长、分辨率、修改次数或交付承诺。

## 11. 常见问题与已验证处理方法

| 触发/现象 | 原因或排查路径 | 正确处理与验收 |
| --- | --- | --- |
| 本地没有截图/二维码 | 内存新库、错PRICING_DB_PATH、未发布素材 | 查/api/home与图片响应；用已有真实本地库副本预览，不伪造联系方式 |
| 价格改源码后线上不变 | 种子只导入一次；生产来自持久库 | 确认真实库，用后台/API/store定向更新，检查公开API及浏览器 |
| 官网/本地套餐数不同 | 生产库与种子不同；分类/记录隐藏 | 按分类+ID比对，再查后台状态；不整库同步、不强行凑数 |
| 英文说明少了 | 曾使用正则删除含金额句 | 使用catalog-en完整说明；保留数量、折扣、样品及授权要求 |
| 英文仍有中文 | 动态目录/默认提示未翻译 | 全分类全分页+详情+导出扫描，添加精确词条和覆盖测试 |
| 语言按钮与导航重叠 | `.home-header nav`全局规则误伤 | 排除language-switch，独立网格定位，手机截图验收 |
| 页面水合错误/闪烁 | 首次SSR与客户端读取location不一致 | 初始可预测状态，useEffect后更新href；验证控制台和英文预渲染 |
| 服务页英文404/仍中文 | 只发前端或缺少英文HTML/Node路由 | 完整构建并部署server/shared/dist，直接curl英文HTML |
| 新资源404 | dist只同步旧跟踪文件或运行目录混用 | 完整新release构建、核验manifest及每个引用，不在current边构建 |
| API保存返回409 | 后台旧version覆盖新记录 | 重新读取最新版本并合并用户意图，不能强制覆盖 |
| scripts嵌套事务报错 | saveRecord已有事务，外层又BEGIN | 复用现有store事务边界，不套第二个BEGIN；在独立库验证 |
| 公网80/443拒绝连接 | 历史曾是Nginx容器停机，根因未确认 | 先查容器/服务状态与日志；不得见此表就直接重启所有服务 |
| 构建通过但正式页无变化 | Git更新不等于release切换 | 核实current、进程工作目录、资源哈希、实际服务重启及线上响应 |

## 12. 本地开发与验证

在真实官网仓库下执行，Node 24+：

```sh
cd offsite
npm ci --ignore-scripts
npm run dev -- --host 127.0.0.1 --port 4287 --strictPort
```

开发也使用真实API；先设置独立PRICING_DB_PATH，避免创建/修改错误数据库。
正式路由、预渲染、静态服务页验收使用生产运行方式：

```sh
PUBLIC_ORIGIN=https://www.yingyaozw.com npm run build
npm run test:backend
HOST=127.0.0.1 PORT=4287 PRICING_DB_PATH=/absolute/path/to/preview.sqlite npm start
```

2026-12-12最后本地完整回归为29/29；这是历史证据，接手后按实际改动重跑，不照抄结论。
测试包含认证、CSRF、持久化、素材、公开路由、SEO、双语、美元规则和612项英文覆盖。
浏览器验证至少包括主要交互、控制台、图片、详情/抽屉、四档宽度；全目录英文改动检查全部分类分页。
`git diff --check`；确认没有提交数据库、凭证、环境文件、依赖目录或临时QA报告。
2026-12-14红人库实现已重新构建并运行41项后端测试，0失败；浏览器检查新增目录及原首页/报价页双语四档宽度，详见红人库专项文档。独立子代理审查因允许模型不可用未完成，不得据此声称已完成独立review。

## 13. 生产接手、发布与回滚

历史部署参考（必须以 `systemctl cat`、进程和真实环境核实）：
- 仓库 `/opt/yingyao-static`；current `/opt/yingyao-offsite/current`。
- 独立数据 `/opt/yingyao-offsite/data/pricing.sqlite`；Node端口4173。
- 参考服务文件 `deploy/yingyao-offsite.service`，www-data运行；参考HOST为Docker桥172.18.0.1。
- Nginx容器历史名称 `yingyao-static`；其他项目共用网络时保留compose.admin1101.yaml等现有配置。

发布顺序：确认范围→记录SHA/release/公开ID→备份数据→新release构建→独立副本验收→定向业务更新→切current→重启对应服务→正式域名验收。
不能只复制dist、只pull或仅restart就声明上线；同步server/shared及完整产物。
回滚优先切回旧release；数据库变更单独记录和恢复，不能整库覆盖期间新增的需求或账户。
不可无授权改shared schema、依赖、根配置、CI、持久化结构或无关基础设施。

## 14. 专项文档与后续维护

- [README](README.md)：仓库概览和历史部署背景；其中旧release路径不代表当前运行版本。
- [BACKEND](offsite/BACKEND.md)：后台功能、API、认证、内容管理和数据说明。
- [GEO部署](offsite/docs/GEO-DEPLOYMENT.md)：正式路由、构建、SEO验收和回滚。
- [国际化](offsite/docs/LANGUAGE-SWITCH.md)：语言、词典、预渲染、美元规则。
- [英文目录](offsite/docs/CATALOG-ENGLISH.md)：本土化原则与目录完整性。
- [红人库效率](offsite/docs/CREATOR-EFFICIENCY.md)：客户预算/批量选择/询价流程、索引缓存、性能基准与验收。
- [Amazon公开发现资料](offsite/docs/AMAZON-PUBLIC-CREATORS.md)：新增979条去联系人资料、来源筛选、类别映射、真实头像获取与回退。
- [红人资源库](offsite/docs/CREATOR-DIRECTORY.md)：独立目录设计、422人公开数据、21类分类、授权参考价、构建及验收。
- [客户素材](offsite/docs/CUSTOMER-FEEDBACK.md)：截图/二维码导入与保留规则。
- [本轮红人库上线提示词](offsite/docs/DEPLOY-CREATORS-20261214.md)：代码发布、隔离验证、原数据保留、正式验收和回滚；本轮不调价、不导入旧套餐/素材。
- [部署任务提示词](offsite/docs/DEPLOY-PROMPT-20261212.md)：2026-12部署任务的历史执行包，不是重复执行的无条件授权。
- [买家问答源表](offsite/docs/GEO-BUYER-QA.csv)：已确认P01–P24文案，构建需要24条完整记录。

旧QUALITY_REVIEW、README片段、历史提示词可能落后于当前实现；以现有源码、真实API和运行环境交叉核对。
重大变更后更新本文件：日期、已验证现状、功能入口、业务约束、已知问题和验证证据。
不要把临时端口、推测根因、尚未执行的测试或未读取的服务器状态写成确定事实。

## 2026-12-14 红人库实现与GitHub发布

- 新增 `/creators` 与 `?lang=en` 独立页面；首页仅增加导航/页脚入口，报价页增加导航入口。
- 用户Excel实际422人、422张头像、21个原子类目；原编号跳号，末位YY470不等于470人。保留原编号、名称、类目、中文介绍，并维护完整英文介绍。
- 首版隐藏价格；本轮用户明确要求加入价格，已授权按E列显示人民币参考合作价，英文复用既有USD销售规则。300/400/500/600元对应$55/$72/$90/$108；5人待确认保持询价。原XLSX仍不公开，不改原报价数据库。
- 新数据为静态公开资料，见 `offsite/shared/creators/` 与 `offsite/public/assets/creators-20261214/`；未迁移或写入生产SQLite，截图/二维码继续走原API。
- 首页/报价页/红人页统一使用 `offsite/src/site-navigation.jsx` 的6项菜单与当前页下划线；新增 `creator-controls.css` 统一搜索、排序、收藏与价格布局。价格升降序、待确认置后和导出共用 `shared/creators/pricing.mjs`。
- 红人库新增单人预算、多词双语搜索、本页批量加入、参考小计与合作需求复制/导出；仅待确认项目不显示零价。草稿使用独立键 `yingyao-creator-brief-v1`，不上传服务器。索引/金额缓存和清单按需加载详情见[红人库效率](offsite/docs/CREATOR-EFFICIENCY.md)。
- 红人意向使用独立键 `yingyao-creators-v1`，不改变报价询价单；支持搜索、分类、排序、每页12项、详情、意向复制和微信咨询。
- 已运行正式构建与41项后端回归，0失败；完成双语六档宽度的三页导航与价格兼容检查；此前已完成目录全部36页/422人/422头像、主要交互及异常回退验收，控制台/资源无错误。已手工审查；独立子代理审查因允许模型服务不可用未完成，证据与限制见[红人资源库](offsite/docs/CREATOR-DIRECTORY.md)。
- 本地原库哈希未变，预览使用一致性备份；生产公开catalog/home两次读取一致，仍为534项报价、10张截图，二维码与截图响应/哈希已核对。本次未写生产数据。
- 本地开发基线42489c8（main）。用户已明确授权本轮Git提交与推送；发布提交以包含本节和部署提示词的main提交为准，功能提交d4ba5939a0ec938cfa8c681d7c7335ecfa7b9efc已推送origin/main并通过ls-remote核对。未登录服务器或部署，新页面不能据GitHub更新宣称上线。

## 15. 下次聊天可直接复制

```text
这是荧耀站外官网项目。请先阅读仓库根目录PROJECT_HANDOFF.md，再读取与本次任务相关的专项文档。
先核对Git、真实源码、公开API和运行环境，不把种子数据当生产数据，不覆盖客户截图/二维码/报价数据库。
延续白底橙色的B2B设计，保留中英文、USD销售规则、完整目录和询价单流程。
目标：[填写本次需求]。请直接推进必要的实现和验证，区分本地、GitHub、部署与线上验收，最终更新交接文档。
```

## 本轮GitHub交付记录

用户已授权将本轮红人库、中英文导航、价格与效率优化代码、完整构建产物、422张头像和交接文档提交到origin/main。部署交接入口：[DEPLOY-CREATORS-20261214.md](offsite/docs/DEPLOY-CREATORS-20261214.md)。功能发布提交 `d4ba5939a0ec938cfa8c681d7c7335ecfa7b9efc` 已成功推送 `origin/main`，ls-remote确认远端完整SHA与本地一致；随后仅更新本节发布凭据。服务器未部署，线上新功能尚未验收。

发布前重新执行正式构建、41项后端测试及git diff --check，独立子代理审查服务503限制仍保留。原数据库、环境配置、源XLSX、凭证、node_modules和临时QA报告不入Git；红人公开参考价按用户授权保留。dist新增文件虽被ignore，发布时须显式包含完整新产物，避免仅提交旧跟踪文件造成404。

## 2026-12-14 Amazon大众红人发现目录扩充

- 读取用户引用任务01a2749e-a07a-7362-9079-62ca4c9237ff，使用其981行公开数据快照；两组重复店铺合并为979条SI编号资料，与原422条YY目录共1401条资料，跨来源身份未验证。
- 在现有/creators内增加source=community/curated筛选；原18类商品方向映射现有类目并新增crafts，总22类。保留多类目、推广方式和去联系人简介，来源筛选计数与URL状态一致。
- 邮箱、电话、店铺地址、联系字段与原始JSON/CSV/XLSX不进入网站或Git；公开发现名单按用户授权统一350元起，英文From $80；不宣称这是来源报价或已建立合作。原有422人价格和SQLite不变。
- 头像仅取对应公开Amazon店铺profile-image，使用本地缩略图；无法取得时首字母回退，不用商品图、同名照片或生成脸。实际图片数以community-provenance.json为准。
- 中文摘要按原类别生成，原始英文简介在详情中保留（去联系方式）；没有来源简介时明确缺失。不能把类目摘要称作完整传记翻译。
- 详见AMAZON-PUBLIC-CREATORS.md；部署需完整shared/dist和新图片目录，不执行旧调价或素材导入。939个标准店铺图片入口完成尝试，取得335张可公开头像，644条首字母回退；图片文字检查发现1张含联系入口，已排除。981个原名单邮箱未进入公开资料或构建文本。正式构建、45项测试与双语来源/品类/搜索/起价预算/意向验证通过，生产未部署。

## 2026-12-14 红人库选人体验与UI迭代

- 压缩首屏、卡片类目最多展示3项并提示剩余数；详情与对比保留完整类目。底部选人工作台统一对比/意向入口，手机预留底部空间。
- 新增最多3人并排对比，核对来源/品类/介绍/参考起价后加入意向；对比状态仅当前会话，意向继续使用原独立本地存储。50人容量不足时明确提示，不静默批量截断。
- 筛选标签支持逐项移除，直接跳页并通过URL刷新恢复；来源分类统计预计算缓存。体验入口和性能测量见CREATOR-EFFICIENCY.md，不承诺全站“100倍”提升。
- 本轮没有修改原始名单、照片、报价数据库或USD规则，新增大众红人仍为350元起/80美元起；联系方式隔离保持。完成后按本轮新测试与浏览器实测报告，不复用历史测试结论。

本轮选人UI完成验证：48项测试、正式构建、双语主流程与边界浏览器检查通过；移动端来源/预算可展开，筛选chips与直接跳页、3人对比、接近50人容量提示及原起价导出均已验证。联系方式隔离复核通过。Git提交与服务器上线仍按实际操作分别核实，不自动推断生产已更新。

## 2026-12-14 统一红人目录与预算控件（当前规则）

- 按用户最新要求，客户页面不再区分资料来源：移除来源下拉、卡片来源标签、对比来源字段和来源筛选标签，统一浏览1401条资料与22个类目。
- 老链接的source=community/curated参数在前端读取时忽略并从URL移除；关键词、品类、预算、排序、已选及页码仍保持原状态。内部source字段和审计文件保留，用于溯源及既有价格规则，不作为客户分类入口。
- 预算改为“单人预算 / Budget per creator”：标签在上、紧凑44px下拉在下，箭头独立留白、键盘焦点清晰；手机常驻显示预算和整行批量加入，无需展开额外面板。预算仍按参考起价筛选，最终费用与授权排期需确认。
- 大众红人维持350元起/80美元起，原YY目录价格未改；没有修改报价数据库、客户截图、二维码或联系人数据。
- 验证：正式构建成功，48项测试通过；Playwright双语验证旧来源URL归一、全量1401条、预算/刷新/类目保留、SI价格、详情/三人对比以及320/390/768/1440宽度无横向溢出，未发现控制台或运行时错误；桌面与手机截图已检查。Browser plugin not available，使用现有Playwright，无新增依赖。完成前使用frontend-testing-debugging与verification-before-completion流程，并进行定向diff复核。
- 本节记录本地验证；Git交付状态以实际提交与远端核对为准，服务器部署仍由用户执行。
