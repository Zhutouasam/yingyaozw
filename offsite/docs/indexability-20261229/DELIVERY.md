# 交付报告：官网结构、索引入口与品牌实体

状态：**已按负责人确认的 301 对照表上线；生产验收通过。Google 官方外部检测仍待复核，详见下文。** 上线时间：北京时间 2026-12-29 01:30。审计在修改代码前生成，见 AUDIT-BEFORE.md、before.json 和 evidence/ 原始响应。保留 Vite + React 静态预渲染、Node HTTP/API 与现有 Nginx 部署方式。

## 已核实的审计结论

1. 16 个中英文核心版本原先已 200、自指 canonical，并有 zh-CN/en/x-default；首页已直接链接 Facebook 服务页，不将它误判为当前孤岛。中文其余核心页原先也能直接到达。
2. /index.html 是独立 200 的空壳入口，没有 canonical；补充实测还发现 home.html、quote.html、creators.html、问答/服务的 index.html 及英文构建文件也暴露为独立 200。证据在 evidence/build-aliases-before.json。这些重复入口采用 301 保留，不删除旧入口。
3. 旧尾斜杠规则混合：quote/creators 无斜杠，问答/服务有斜杠，反向入口用 308。本次统一页面尾斜杠，旧入口 301，完整表见 URL-REDIRECT-MAP.md。HTTPS + www 继续保留，Nginx 在 http/裸域名处直接构造最终路径。
4. sitemap 原先已由构建脚本自动生成，共 16 条，当前没有 lastmod，已不同于负责人此前看到的写死日期版本。新增内容摘要历史：内容真正变更才更新 lastmod，相同内容重复构建保持时间不变。
5. 现有正文已经预渲染。首页 H1 只有口号、部分页面缺面包屑、联系信息不完整、Twitter 分享元信息缺项、图片仍为 JPEG，属于本次实际修补项。
6. robots 原有 Allow: / 与 Sitemap 均保留；未新增 GPTBot/ClaudeBot/PerplexityBot 屏蔽。随机不存在路径原先就是真 404；上线版本继续真 404，且不执行首页应用脚本。

## 具体实现

- shared/site-routes.mjs 统一页面路由、重复构建入口与语言参数，导航和页脚链接使用最终规范地址。四个服务相互链接，首页/页脚提供全部核心入口。
- 保留 ?lang=en。既有英文有真实正文及标题，继续维护中英文不同语言和互指 hreflang，可避免额外 /en/ 迁移。语言切换为真实 a 标签，中文切换不再制造 ?lang=zh；移除浏览器存储强制跳语言，网址决定语言。
- shared/site-identity.mjs 集中品牌口径、公司全称和负责人确认的邮箱/微信；页脚、首页咨询、Organization/ContactPoint、llms.txt 共用。未更改邮件 DNS，也未验证邮箱收信能力。
- 首页标题/H1 明确站外推广服务商；报价页、红人库 H1 说明用途。服务内容保留真实适合对象、准备资料、交付边界与 FAQ，补充合作流程，未新增客户或案例数据。
- 所有核心页具有 Organization/WebSite/WebPage/BreadcrumbList，服务页有 Service；已有问答及报价 FAQ 的 JSON-LD 使用可见文案。未加入评分、成交数据、价格承诺或虚构资质。
- 补全 twitter:title/description/image，保留 OG。llms.txt 包含实体口径、服务范围、16 页语言入口说明、红人库和公开联系方式。
- scripts/finalize-public.mjs 使用统一路由表产生 sitemap 并检查 canonical、noindex；shared/page-history.json 保存内容摘要与真实变更时间。新增/删除服务跟随 servicePages 以及构建/路由表，不维护第二份手写 sitemap。
- 图片保留原文件，同时生成 WebP；Logo 与首页装饰资源明确使用 WebP，其余原图片 URL 可按 Accept 协商 WebP。保留尺寸与 alt，装饰资源延后加载；图片缓存 1 天，哈希 JS/CSS 缓存 1 年。新增 Brotli，保留 gzip，支持 q=0，XML/TXT/Markdown 也可压缩。

## 验收结果与证据

- 现有后端测试：54 通过、0 失败，见 tests-final.log。
- HTTP/HTML/结构化数据一致性检查：351 通过、0 失败，见 candidate-acceptance.json。逐页状态、canonical、hreflang、sitemap 和点击数见 candidate-ACCEPTANCE.md。
- 8 个中文页从首页 0–1 次点击可达；英文 1–2 次点击。16 页均自指 canonical。16 个旧构建入口均保留单跳 301。
- 重复构建后 sitemap 和 page-history 字节不变，验证 lastmod 不随每次打包伪更新。
- 已比较 Googlebot/GPTBot/ClaudeBot/PerplexityBot 收到的 HTML，相同，无按 UA 区分内容。
- 移动端首页、报价、红人库、中英文服务页检查已完成；浏览器未捕获脚本异常。结果见 browser-local.json，截图见 evidence/*-mobile.png 与 home-desktop.png。
- 816 张图片原文件共 9,336,944 字节，WebP 共 4,448,608 字节，文件体积减少约 52.4%；这是资产大小对比，不是转化率或 CWV 得分。
- Nginx 配置已在生产容器通过 nginx -t 并重载；综合后台与 Noon 代理目标保持本次确认的版本。

Google 官方外部测试**尚未取得结果**，不能声称“富媒体测试通过”或提供分数。上线后已重试首页和 Facebook 服务页：PageSpeed API 均返回 429（quota_limit_value=0）；网页均提示 Unable to resolve。截图见 [首页 PSI](evidence/psi-home-live.png)、[服务页 PSI](evidence/psi-service-live.png)，API 原始响应见 evidence/psi-home-api-live.json 和 psi-service-api-live.json。Google 公共 DNS 曾返回正常 A 记录；网页报错本身不足以确认 DNS 故障。

富媒体结果测试已实际填写并提交两个公开网址，界面返回 “Something went wrong / Log in and try again”，未取得测试结果。过程见 rich-results-live-submitted.json，截图见 [首页富媒体测试](evidence/rich-results-home-submitted-live.png)、[服务页富媒体测试](evidence/rich-results-service-submitted-live.png)。未绕过登录限制。负责人可使用已登录的 Google 浏览器重跑；本地/生产 JSON-LD 的解析、必需实体字段和可见文案一致性均已验证，这些检查不能替代 Google 官方验证。FAQPage 标记也不保证商业站展示 FAQ 富媒体结果。

## 后台与容器清理

综合后台保留 yingyao-admin-v2-release-533d4257（镜像 yingyao-admin-v2-app:533d425715db），北京时间 12 月 29 日 01:41 启动，清理前已承接正式 /admin1101 入口。已从运行产物中核实同时包含 Noon 运营 API 与站外推广管理页面/API；未以旧工作目录的 Git HEAD 重建后台。

本次累计删除 20 个旧版本/探测/QA 容器，保留 6 个实际使用的容器：当前综合后台、后台 Nginx、后台数据库、官网 Nginx、Noon 应用及 Noon 数据库。本机 8081 的旧代理已切到当前综合后台后再清理旧容器。官网、后台、本机代理入口复测均 200。未删除镜像或数据卷；QA 数据库删除前有权限 0600 的备份，生产数据库未修改。清单和记录见 container-cleanup/result.json；该目录含数据库备份，保持 0700，不作为公开站点文件。

## 部署与回滚

1. 负责人已在本次会话回复“确认”，URL-REDIRECT-MAP.md 的旧→新 301 表已据此启用。未删除原有入口。
2. 执行 `bash /opt/yingyao-audit/deploy.sh --confirmed-url-map`。使用已经验收的 dist，不需要在生产临时安装依赖。脚本保存旧 current 指向和 Nginx 配置，保留旧哈希静态资源，原子切换 current，重启官网 Node，检测并重载 Nginx，最后运行公开域名逐页验收。脚本确认当前综合后台和 Noon 代理与候选一致，若它们又有更新则拒绝覆盖。
3. 如失败脚本自动回滚；人工回滚执行 `bash /opt/yingyao-audit/rollback.sh <部署输出的备份目录>`。恢复官网 current 与官网 Nginx，不切换综合后台镜像，不恢复或覆盖业务数据库。
4. 官网构建方法：在候选根目录运行 `npm ci`、`npm run build`、`npm run test:backend`。新/变更图片使用 sharp 转换；本机 npm 注册表连接超时、缺 native libvips 时，本次采用已有本地镜像的独立无网络容器生成 WebP，未在运行中的后台容器安装软件。已生成的 WebP 随候选目录交付，图片未变时构建复用它们。
5. 上线后负责人在 GSC 重新提交 https://www.yingyaozw.com/sitemap.xml；对所有改动的中文核心规范网址逐个“测试实际网址”并再次请求编入索引。旧 /quote、/creators 应由 301 归并，提交新规范网址。继续观察“已发现—尚未编入索引”、Google 选定 canonical 与抓取记录，不能保证收录时间或 AI 引用。
6. @yingyaozw.com 邮箱：负责人已授权展示 milo@yingyaozw.com；实际 MX/SPF/DKIM/DMARC 仍待选定邮件服务商后提供准确记录值，未猜值、未改验证 TXT。

## 逐个改动文件

| 文件 | 类型 | 目的 |
|---|---|---|
| package-lock.json | 修改 | 锁定新增图片构建工具 sharp 的依赖版本 |
| index.html | 修改 | 更新首页入口的主题和品牌相关元信息 |
| image-optimization.json | 新增 | 记录原图、WebP 与尺寸，供构建复用 |
| package.json | 修改 | 声明 sharp 图片构建开发依赖 |
| src/site-footer.jsx | 新增 | 统一可见公司、品牌、邮箱、微信和核心页面链接 |
| src/home.jsx | 修改 | 首页主题 H1、可抓取导航及联系区引用统一信息 |
| src/theme.css | 修改 | 配合统一页脚和报价 FAQ 的页面样式 |
| src/creator-directory.jsx | 修改 | 规范红人库标题、链接和统一页脚 |
| src/language-switch.jsx | 修改 | 生成指向规范中英文地址的真实语言切换链接 |
| src/site-brand.jsx | 修改 | 使用优化后的品牌图片与统一站点链接 |
| src/hero-resources.jsx | 修改 | 首屏资源图片优化及加载顺序调整 |
| src/quote-faq.jsx | 新增 | 让报价 FAQ 在客户端渲染后仍与 JSON-LD 一致 |
| src/catalog.jsx | 修改 | 报价目录的标题、FAQ、规范链接与页脚衔接 |
| src/entry.jsx | 修改 | 客户端入口使用规范语言和页面组件 |
| src/use-home-summary.js | 修改 | 首页公开联系信息使用已确认的品牌联系方式 |
| scripts/build.mjs | 修改 | 协调预渲染、语言版本和最终公开文件生成 |
| scripts/build-english-pages.mjs | 修改 | 生成真实英文正文、元信息及语言链接 |
| scripts/finalize-public.mjs | 新增 | 校验可收录页面，生成 sitemap/robots/llms 与内容更新时间 |
| scripts/build-public-pages.mjs | 修改 | 生成服务和问答页面的主题、流程、内链及结构化数据 |
| scripts/build-images.mjs | 新增 | 使用 sharp 生成可复用 WebP 及图片尺寸信息 |
| public/language-preference.js | 修改 | 移除存储语言覆盖网址所表示语言的行为 |
| public/service-pages.css | 修改 | 服务页流程、内链与统一页脚样式 |
| shared/page-history.json | 新增 | 持久保存页面内容摘要和真实变更时间 |
| shared/public-content.mjs | 修改 | 统一服务、FAQ、流程和公开联系文案 |
| shared/public-document.mjs | 修改 | 统一 HTML head、canonical、hreflang 和 JSON-LD |
| shared/language.mjs | 修改 | 规范参数语言解析及中英文链接 |
| shared/site-routes.mjs | 新增 | 集中页面路由、尾斜杠、语言和旧构建入口映射 |
| shared/site-identity.mjs | 新增 | 集中公司、品牌、官网、Logo、邮箱和微信口径 |
| shared/creators/copy.mjs | 修改 | 红人库页面主题与中英文可见文案 |
| shared/translations/site-en.mjs | 新增 | 维护新增或调整文案的英文版本 |
| server/creators.test.mjs | 修改 | 验证红人库公开路由与页面行为 |
| server/seo.test.mjs | 修改 | 验证规范网址、状态码、结构化数据和压缩缓存 |
| server/language.test.mjs | 修改 | 验证语言参数与规范跳转 |
| server/index.mjs | 修改 | 提供规范跳转、真 404、WebP 协商和 Brotli/gzip/缓存响应 |

官网 Nginx 配置模板：/opt/yingyao-audit/nginx-candidate.conf；已写入并启用 /opt/yingyao-static/nginx/default.conf。

## sitemap 上线最终内容

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.yingyaozw.com/</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/?lang=en</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/quote/</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/quote/?lang=en</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/creators/</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/creators/?lang=en</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/buyer-qa/</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/buyer-qa/?lang=en</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/services/amazon-offsite/</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/services/amazon-offsite/?lang=en</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/services/facebook-groups/</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/services/facebook-groups/?lang=en</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/services/influencer-video/</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/services/influencer-video/?lang=en</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/services/pr-media/</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
  <url><loc>https://www.yingyaozw.com/services/pr-media/?lang=en</loc><lastmod>2026-12-28T17:15:20.795Z</lastmod></url>
</urlset>
```

## robots 最终内容

```text
User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin/
Disallow: /api/auth/
Sitemap: https://www.yingyaozw.com/sitemap.xml
```

补充验收：独立、仅监听容器回环接口的 Nginx 进程已验证 72 种旧路径/语言参数组合，全部直接 301 到最终 HTTPS www 规范网址；测试 Nginx 已退出。见 nginx-redirect-check.json。

## 正式站上线记录与验收

- 当前版本：`/opt/yingyao-offsite/releases/20261229-indexability`，`/opt/yingyao-offsite/current` 已指向该目录；官网 systemd 服务 active。
- 生产 HTTP/HTML/元数据/结构化数据/链接检查：**350 通过，0 失败**，见 [逐页验收表](live-ACCEPTANCE.md)、live-acceptance.json。候选阶段 351 项多出的 1 项是“重复构建不改变 lastmod”；为避免在运行目录重复构建，生产阶段未再执行该构建稳定性检查。
- 正式公网 4 种协议/主机 × 18 种旧路径/语言组合：**72 通过，0 失败**，均单跳 301 到返回 200 的最终规范地址，见 live-supplemental.json。
- 手机端中文首页、Facebook 服务页、报价页、红人库和中英文首页/服务页：无捕获的脚本异常、无横向溢出，FAQ 与客户端渲染后的正文一致，见 browser-live.json 和 evidence/live-*-mobile.png。页面还保留了首轮候选截图。
- 正式 `/admin1101` 与本机 8081 均正常进入当前综合后台登录页，最终 200。此项验证入口可用性；本轮没有重新登录执行业务写入测试。
- sport/toy/case/pet/grocery 五个 Noon 子站均返回 200；两个原有站点验证 TXT 文件内容与旧版本及公网响应逐字节相同，见 live-noon-verification.json。未操作验证 DNS。
- 容器最终清单见 containers-final.json：共 6 个在用容器，当前综合后台镜像仍为 `yingyao-admin-v2-app:533d425715db`；本次只发布官网。

回滚备份：`/opt/yingyao-backups/indexability-20261229-013007`。需要撤销本次官网发布时执行：

```bash
bash /opt/yingyao-audit/rollback.sh /opt/yingyao-backups/indexability-20261229-013007
```

回滚配置会保留回滚当时的最新综合后台及 Noon 代理目标（见 render-rollback-nginx.py、rollback-preservation-check.json）。本次回滚仅恢复官网版本指向和官网 Nginx 配置，不回切综合后台，不覆盖 Noon 或业务数据库。发布时保留的旧哈希静态资源用于已打开旧页面的访客。

负责人后续动作详见 [GSC 与官方复核清单](GSC-NEXT-STEPS.md)。本次未承诺收录时间、排名或 AI 引用结果。

## 收尾发现的后台更新与补充配置

官网 01:30 上线后，综合后台另于北京时间 01:41 更新到 `533d4257`。本轮收尾从正式 Nginx 配置核实新版本已承接流量，健康检查正常，运行产物共 106 个路由，包含 Noon 运营 API 和站外推广管理页面/API。因此按当前线上版本处理：将本机 8081 代理同步到新后台，确认两套 Nginx 均不再引用 `075f9198`，再移除这个旧应用容器。第一轮清理 19 个，收尾补充清理 1 个，累计 20 个；最后保留 6 个在用容器。新增清理记录见 container-cleanup/20261229-075-to-533/result.json。未删除镜像或数据卷，未读写业务数据库。

同时修正官网回滚工具：从回滚执行时的生产配置提取当前综合后台和 Noon 目标，写入旧版官网配置，再恢复官网。已用旧官网配置与当前新后台做离线合并校验，保证官网回滚不把综合后台指回已清理的容器。该验证没有实际回滚生产站。

| 额外配置/运维文件 | 改动目的 |
|---|---|
| /opt/yingyao-static/nginx/default.conf | 启用规范化跳转，保留当前综合后台和 Noon 代理 |
| /opt/yingyao-admin/.deployment/nginx.test.conf | 将本机 8081 后台入口同步到当前 533d4257 版本 |
| /opt/yingyao-audit/nginx-candidate.conf | 与已上线官网规则及当前后台目标保持一致 |
| /opt/yingyao-audit/deploy.sh | 备份、原子发布、当前后台目标保护、生产验收和失败回滚 |
| /opt/yingyao-audit/rollback.sh | 回滚官网，并保留回滚时最新的后台/Noon 路由 |
| /opt/yingyao-audit/render-rollback-nginx.py | 将最新后台/Noon 目标合入旧官网配置 |
| /opt/yingyao-audit/acceptance.py | 逐页 HTTP、canonical、语言、结构化数据、链接与响应策略验收 |

当前 6 个在用容器的名称、镜像和状态见 containers-final.json；公开入口复核见 final-public-probes.json。原始审计末尾曾提出构建 HTML 入口返回 404 的初步建议；最终确认方案已统一采用 301 保留旧入口，以 URL-REDIRECT-MAP.md 和生产验收为准。
