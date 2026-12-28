# 修改前审计（2026-12-29，Asia/Shanghai）

记录先于代码修改生成。线上快照和响应头见 evidence/；before.json 保存逐页正文、canonical、hreflang、链接和结构化数据。GSC 的 2/14 收录状态来自负责人实测，本轮未使用 GSC 账号再次核验，不据此推断唯一原因。

| 要求 | 现状 | 证据与结论 | 网址 |
|---|---|---|---|
| 1 站内链接 | 已满足关键可达性；可统一页脚 | 首页 HTML 存在四个服务页、报价、红人库、买家问答真实 a 标签，中文核心页均 1 次点击可达。Facebook 页当前不是孤岛。 | https://www.yingyaozw.com/ |
| 2 网址规范化 | 存在缺陷 | /index.html 返回 200，无 canonical/H1；/quote/→308 /quote，/buyer-qa→308 /buyer-qa/，规则混用。HTTP 和裸域名已 301 到 HTTPS www。 | https://www.yingyaozw.com/index.html |
| 3 canonical | 16 个核心版本已具备 | 中文/英文均自指，无英文 canonical 到中文。 | https://www.yingyaozw.com/services/facebook-groups/?lang=en |
| 4 中英文 | 已具备基础；切换需规范化 | 参数版正文已分别输出中英文，已有 zh-CN/en/x-default；真实 a 标签切换中文会生成 ?lang=zh。保留参数版，避免额外语言迁移。 | https://www.yingyaozw.com/?lang=en |
| 5 sitemap 与 robots | 部分满足 | 当前 16 条由构建脚本自动生成，无 lastmod，而非仍写死 2026-11-12；需添加可持久化真实内容变更时间。robots Allow: /，仅限制管理/认证 API，未单独屏蔽 AI 爬虫。 | https://www.yingyaozw.com/sitemap.xml |
| 6 状态码 | 核心正常；重复入口异常 | 16 页 200；随机不存在路径 404，非跳首页；/index.html 是重复首页入口。无业务删除页面清单，不猜测重定向。 | https://www.yingyaozw.com/not-found-yingyao-audit-20261229 |
| 7 页面主题 | 部分满足 | 现有 title/description 各页不同；首页 H1 只有“让好产品，被更多人看见。”，需明确站外推广服务商。部分标题需统一主题在前。 | https://www.yingyaozw.com/ |
| 8 JSON-LD | 部分缺项 | Organization/WebSite/Service/FAQ 已有；Organization 无 logo/联系入口，BreadcrumbList 仅服务页具备，其余页面需补。 | https://www.yingyaozw.com/ |
| 9 可抓取正文、图片与页脚 | 正文已直出；品牌与联系方式需统一 | 首页、服务页、报价、红人库均存在原始 HTML 正文；本轮页面图片均有宽高。各页品牌说法不统一，静态服务页和页脚缺少联系入口。公开 API 返回邮件/微信号为空，另有现存微信二维码地址，不编造账号。 | https://www.yingyaozw.com/api/home |
| 10 分享标签 | 部分缺项 | 已有 OG 标题/描述/图、twitter:card；缺 twitter:title/description/image。 | https://www.yingyaozw.com/services/amazon-offsite/ |
| 11 llms.txt | 已有；需补齐 | 已 200 提供公司和服务链接，但缺红人库和明确联系入口，品牌描述需按负责人统一口径。 | https://www.yingyaozw.com/llms.txt |
| 12 性能 | 部分满足；待量测 | 已有静态 JS/CSS 哈希缓存和 gzip；图片仍 JPEG，原始图片只给 no-cache，首屏资源图多张预加载。PageSpeed API 返回 HTTP 429 配额不足，保留原始结果。 | https://www.yingyaozw.com/assets/yingyao-logo-nav.jpg |
| 13 企业邮箱 | 本次不操作 DNS | 负责人说明目前无邮件解析，未选择服务商；待提供 MX/SPF/DKIM/DMARC 正式值。GSC DNS/验证文件不改动。 | https://www.yingyaozw.com/ |

## 原始逐页检查

| URL | 状态 | title | H1 |
|---|---|---|---|
| https://www.yingyaozw.com/ | 200 | 荧耀站外｜亚马逊站外推广、Facebook群组与红人视频服务 | 让好产品，被更多人看见。 |
| https://www.yingyaozw.com/quote | 200 | 荧耀站外｜跨境电商推广渠道与报价 | 跨境电商推广渠道与报价说明 |
| https://www.yingyaozw.com/creators | 200 | 红人资源库｜荧耀站外 | 为你的产品，找到合适的红人。 |
| https://www.yingyaozw.com/buyer-qa/ | 200 | 站外推广买家问答｜荧耀站外 | 站外推广买家问答 |
| https://www.yingyaozw.com/services/amazon-offsite/ | 200 | 亚马逊站外推广服务｜荧耀站外 | 亚马逊站外推广服务 |
| https://www.yingyaozw.com/services/facebook-groups/ | 200 | Facebook群组与Deal网站推广｜荧耀站外 | Facebook群组与Deal网站推广 |
| https://www.yingyaozw.com/services/influencer-video/ | 200 | 红人视频与产品开箱合作｜荧耀站外 | 红人视频与产品开箱合作 |
| https://www.yingyaozw.com/services/pr-media/ | 200 | PR媒体与新闻稿发布服务｜荧耀站外 | PR媒体与新闻稿发布服务 |
| https://www.yingyaozw.com/?lang=en | 200 | Yingyao Offsite | Amazon Promotion, Facebook Groups & Influencer Videos | Great products.A wider audience. |
| https://www.yingyaozw.com/quote?lang=en | 200 | Yingyao Offsite | Ecommerce Channels & Pricing | Ecommerce promotion channels & pricing guide |
| https://www.yingyaozw.com/creators?lang=en | 200 | Creator Directory | Yingyao Offsite | Find the right creator for your product. |
| https://www.yingyaozw.com/buyer-qa/?lang=en | 200 | Offsite Promotion: Buyer FAQ | Yingyao Offsite | Offsite Promotion: Buyer FAQ |
| https://www.yingyaozw.com/services/amazon-offsite/?lang=en | 200 | Amazon offsite promotion | Yingyao Offsite | Amazon offsite promotion |
| https://www.yingyaozw.com/services/facebook-groups/?lang=en | 200 | Facebook group & deal-site promotion | Yingyao Offsite | Facebook group & deal-site promotion |
| https://www.yingyaozw.com/services/influencer-video/?lang=en | 200 | Influencer videos & product unboxings | Yingyao Offsite | Influencer videos & product unboxings |
| https://www.yingyaozw.com/services/pr-media/?lang=en | 200 | PR media & press release distribution | Yingyao Offsite | PR media & press release distribution |
| https://www.yingyaozw.com/index.html | 200 | 荧耀站外 · 让好产品，被更多人看见 |  |
| https://www.yingyaozw.com/quote/ | 308 |  |  |
| https://www.yingyaozw.com/creators/ | 308 |  |  |
| https://www.yingyaozw.com/buyer-qa | 308 |  |  |
| https://www.yingyaozw.com/services/facebook-groups | 308 |  |  |
| https://www.yingyaozw.com/not-found-yingyao-audit-20261229 | 404 |  |  |
| https://www.yingyaozw.com/robots.txt | 200 |  |  |
| https://www.yingyaozw.com/sitemap.xml | 200 |  |  |
| https://www.yingyaozw.com/llms.txt | 200 |  |  |
| http://yingyaozw.com/ | 301 | 301 Moved Permanently | 301 Moved Permanently |
| http://www.yingyaozw.com/ | 301 | 301 Moved Permanently | 301 Moved Permanently |
| https://yingyaozw.com/ | 301 | 301 Moved Permanently | 301 Moved Permanently |

## 迁移候选（尚未启用）

统一 HTTPS + www，页面路径统一尾斜杠；保留 ?lang=en。待负责人确认后才将候选版本用于生产。

| 旧入口 | 最终地址 | 状态 |
|---|---|---|
| /quote | /quote/ | 301 |
| /creators | /creators/ | 301 |
| /index.html | / | 301 |
| /buyer-qa | /buyer-qa/ | 301（替代现有 308） |
| /services/{amazon-offsite,facebook-groups,influencer-video,pr-media} | 同路径加 / | 301（替代现有 308） |

中英文参数均保留；?lang=zh 归并到无语言参数中文；http/裸域名与上述路径组合直接单跳到最终 URL。明确内部构建 HTML 入口返回 404，避免 home.html/quote.html 等被独立抓取。
