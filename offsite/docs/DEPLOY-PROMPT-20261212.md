# 给服务器 Codex 的部署提示词

请部署 GitHub 仓库 https://github.com/Zhutouasam/yingyaozw 的最新 main：官网中英文切换、画法几何合作案例，以及两项影响者视频报价调整。

请持续执行至部署和验收完成。先阅读仓库 README、offsite/docs/GEO-DEPLOYMENT.md、offsite/docs/LANGUAGE-SWITCH.md 和服务器自身规则。核对实际 systemd 服务、current release、仓库、运行用户与 PRICING_DB_PATH；文档中的参考路径为 /opt/yingyao-static、/opt/yingyao-offsite/current、/opt/yingyao-offsite/data/pricing.sqlite，必须以实际运行配置为准。

1. 保护服务器本地改动；记录当前 Git 提交、旧 release 和 current 指向。不要 reset/clean，不覆盖 .env、证书、生产数据库、上传内容、账户或需求记录。
2. 更新 main，在独立新 release 中使用 Node.js 24+ 构建完整 offsite。运行 npm ci --ignore-scripts、PUBLIC_ORIGIN=https://www.yingyaozw.com npm run build 和 npm run test:backend。不能只同步 Git 已跟踪的 dist 文件，所有新哈希资源和英文 HTML 都须存在。
3. 对真实运行数据库做 SQLite 一致性备份，保留完整可回滚快照，不用本地库覆盖。先预览：node scripts/update-video-prices.mjs <真实数据库绝对路径>。确认仅匹配这两条后执行同命令加 --apply：亚马逊影响者视频和 TK 广告视频 = 200 起 CNY；有版权影响者视频 = 500 CNY。保留其他报价、币种和全部业务数据。记录原价以便仅回滚本次价格。
4. 检查 /api/home 是否已有 10 张客户反馈图和微信二维码。已有内容要保留，不要自动重新导入覆盖现有二维码。只有确认内容缺失且本批素材确需补齐时，按 CUSTOMER-FEEDBACK.md 使用现有导入脚本；它会备份数据库。不得伪造微信号或邮箱。
5. 用生产数据的独立副本启动临时端口验收，通过后按真实发布流程切换 current 并重启官网服务；不修改无关 Nginx、Docker、其他站点。
6. 验收正式域名：中文首页 /、英文 /?lang=en、报价 /quote?category=influencerVideo&lang=zh 及 &lang=en、四个服务页和买家问答。验证中文/EN 切换、刷新与跨页语言保持、分类与锚点、询价单加入/导出，报价为 ¥200 起与 ¥500，截图轮播/灯箱和微信二维码均可加载。检查中英文原始 HTML、lang、title、description、canonical、hreflang、JSON-LD、sitemap、资源状态及浏览器控制台，检查后台仍可访问且 noindex。
7. 任一步失败则停止切换或回滚旧 release，并明确实际结果。最终报告 Git SHA、release、备份路径、两条价格前后值、客户截图数量和二维码响应、构建与测试结果、线上验收结果、回滚办法。不要把仅拉取代码说成部署成功。

授权范围：本次官网发布与上述两条生产报价调整；不授权删除历史数据、修改其他项目或对外发消息。

## 英文美元报价补充

最新版本还包含英文销售价换算。请读取 LANGUAGE-SWITCH.md 的“英文美元报价规则”与 shared/usd-pricing.mjs。
英文价格是含加价的销售参考价，不是纯汇率换算；汇率固定于2026-12-12，人民币及数据库原价不变。
生产验收额外检查英文视频服务：From $40、$760 / 20 orders ($38 each)、$900 / 20 orders ($45 each)、$90。
中文仍为200元起、4000元/20单、5000元/20单、500元。检查美元排序、询价单、导出及数量不被误换汇。
复杂或币种不明确的报价显示 Request a quote，不能擅自填写推测美元金额。

## 英文目录完整本土化补充

还需包含 CATALOG-ENGLISH.md 对应更新：英文报价中所有名称、介绍、交付形式、时间、分类和导出使用完整英文目录；视频分类有四档对比入口。不要以通用占位句或删除含金额句代替现有中文说明的翻译。
发布后以生产数据库的公开报价数量为准，核对所有原公开报价 ID 仍可访问，不要把本地612条数据库覆盖到生产534条数据库。当前生产影像服务只有2条；本地额外20单套餐是否在生产公开，按生产实际已有记录和负责人确认，不自动创建未知套餐。
