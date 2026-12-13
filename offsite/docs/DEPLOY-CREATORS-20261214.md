# 红人库版本：服务器更新与上线提示词

请将 https://github.com/Zhutouasam/yingyaozw 的 main 更新至包含本文件的最新提交，部署到 https://www.yingyaozw.com 。功能提交为 `d4ba5939a0ec938cfa8c681d7c7335ecfa7b9efc`，部署目标须包含该提交及其后交接更新。这是本轮代码发布授权，请直接完成环境核对、备份、新release构建、独立副本验证、切换、正式域名验收和交接更新，遇到真实阻塞再停。不要把git pull成功当作上线完成。

## 首读与范围

先读 PROJECT_HANDOFF.md，再读 offsite/docs/CREATOR-DIRECTORY.md、CREATOR-EFFICIENCY.md、GEO-DEPLOYMENT.md、LANGUAGE-SWITCH.md、CUSTOMER-FEEDBACK.md 及服务器AGENTS规则。

本轮上线：独立中英文红人库 /creators 和 /creators?lang=en；422人、422张头像、21类；中文300/400/500/600元参考价对应英文$55/$72/$90/$108，另5人价格待确认。三个活跃页面导航统一；关键词/分类/单人预算/价格排序/分页、详情、50人意向上限、本页批量加入、参考小计、浏览器本地合作需求、TXT导出、复制并查看微信。中英文预渲染、Markdown和sitemap一并发布。仅待确认项目不显示零元。

这是源码与静态红人资料更新，不需要数据库迁移、业务数据导入或调价。不要执行旧 DEPLOY-PROMPT-20261212.md 的视频调价/新增套餐步骤，不运行update-video-prices或import-customer-feedback，不导入种子。不得把本地612项覆盖生产约534项；不得为凑数新增、恢复或发布隐藏记录。

## 1. 核对真实环境并记录基线

核对仓库remote/分支/状态、当前运行SHA、release/current链接、systemd或真实进程、工作目录、运行用户、Node版本、反向代理、PRICING_DB_PATH及环境文件。历史参考为仓库/opt/yingyao-static、current=/opt/yingyao-offsite/current、数据=/opt/yingyao-offsite/data/pricing.sqlite；以实际配置为准。

git fetch origin后核对目标提交包含本轮源码及文档，记录完整SHA。保护服务器tracked/untracked修改，不reset/clean、不强推、不删除旧release。不要打印.env、Cookie或密钥。

记录发布前/api/catalog所有公开分类+ID、原价与数量；/api/home客户截图记录、微信号/二维码状态，并读取所有公开图片保存状态与哈希。534项/10张是本地检查快照，以发布前真实数据为准，不能删除新增内容。记录首页、英文页、报价页可用性。

## 2. 一致性备份

以真实生产SQLite在线backup创建私有备份，记录绝对路径、时间与可恢复验证结果；不能只复制运行中的主库遗漏WAL。保留环境配置、证书和生产上传资源，备份目录不可公开访问。此次不写业务库，备份只作保护，不要把备份/测试库上传Git或覆盖正在运行的库。

## 3. 独立release完整构建

在新release中检出目标完整SHA，不在current边构建边服务。不仅pull或只拷dist。完整包含offsite的server/shared/public/scripts/src及构建文件；数据库与环境文件使用原有私有路径。

使用现有Node.js 24+，在offsite中执行：

```sh
npm ci --ignore-scripts
PUBLIC_ORIGIN=https://www.yingyaozw.com npm run build
npm run test:backend
```

本地最新41项通过，仅供基线；服务器必须按实际输出报告。没有依赖或根配置变更，不临时升级工具链。无需运行Python导入器，422人JSON和头像已经入库源码。

Git中dist包含构建产物，但仍在服务器完整重建；核对manifest所有imports/dynamicImports/CSS/JS资源、creators.html/creators.en.html、creators.md/creators.en.md、422张头像及中英文home/quote存在，检查权限可读。不能用旧文件清单只同步跟踪过的几个产物。

## 4. 发布前隔离验证

从生产库一致性备份生成独立预览副本，在回环临时端口启动新release，明确指定其PRICING_DB_PATH为副本；不要让QA写真实库，也不创建新管理员。API报价与素材与发布前基线核对。

验证：首页/报价页/红人页中英文导航一致、首屏正文不依赖JS、红人价格/待确认正确；预算300档中文208人且英文$55档同一集合；姓名/编号/中英多关键词、分类、价格升降与待确认置后、URL刷新/语言保持、12条分页与最后一页、详情/Esc/焦点、批量去重与50人上限、参考小计、需求复制/TXT、真实微信二维码。

需求仅浏览器本地保存，不应自动POST或发送。英文参考小计是每位整数美元销售价相加，不能对人民币总和重新加价。仅价格待确认项目须显示询价而非零元。

检查320/390/768/1024/1440/1920与两种语言，无横向溢出或导航遮挡；原报价询价单不丢失，截图/灯箱/二维码及后台noindex正常。没有浏览器工具时明确记录缺少哪些交互验证，不伪称通过。

## 5. 切换与线上验收

隔离验证通过后，使用现有发布方式原子切换current，保持原生产PRICING_DB_PATH/环境与权限，仅重启真实官网对应服务；不重启无关容器或其他站点。记录新PID/实际工作目录/资源哈希/current与SHA对应关系。

正式域名至少GET并检查内容：

- /、/?lang=en、/quote、/quote?lang=en
- /creators、/creators?lang=en
- /creators/?lang=en 必须308到/creators?lang=en
- /creators.md、/creators.en.md、/sitemap.xml
- 四个现有服务页、/buyer-qa/、/admin的noindex
- 新HTML引用的所有静态资源及422头像，无404；lang/title/canonical/hreflang/JSON-LD正确。

执行真实浏览器主要交互或明确限制。对发布前公开报价ID/原价及客户截图、二维码记录和图像哈希复核；合法并发业务更新单独解释，不强行回写基线。本轮不应修改报价或素材。检查错误日志和服务健康；不能以GitHub同步成功代替线上验收。

## 6. 回滚与交付

任何构建/隔离验收失败不切换；切换后异常优先回到记录的旧release并重启同一官网服务，再验收原站恢复。本次无数据库变更，不能用旧整库覆盖发布期间新增客户需求、账户或报价。

最终更新服务器侧交接文档并报告：实际部署完整SHA、旧/新release/current、服务名/运行目录、私有备份路径、实际构建测试、全部线上URL/资源/主要交互结果、公开报价/截图/二维码保留情况、回滚命令或步骤与未完成项。需要Git推送交接记录时仅提交相关文档，不提交生产数据或凭证。
