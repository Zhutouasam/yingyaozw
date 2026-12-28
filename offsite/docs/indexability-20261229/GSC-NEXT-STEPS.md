# 上线后的负责人操作

官网已上线。本清单需要负责人使用自己的 Google 账号执行；本轮未代操作 GSC 账号。

1. 在已验证的 yingyaozw.com 网域资源中重新提交 `https://www.yingyaozw.com/sitemap.xml`，确认提交成功且读取到 16 条中英文网址。
2. 逐个检查下列中文最终网址，先“测试实际网址”，确认可编入索引，然后再次“请求编入索引”。`/quote`、`/creators` 的旧入口已 301，使用带尾斜杠的最终网址提交。

- https://www.yingyaozw.com/
- https://www.yingyaozw.com/quote/
- https://www.yingyaozw.com/creators/
- https://www.yingyaozw.com/buyer-qa/
- https://www.yingyaozw.com/services/amazon-offsite/
- https://www.yingyaozw.com/services/facebook-groups/
- https://www.yingyaozw.com/services/influencer-video/
- https://www.yingyaozw.com/services/pr-media/

3. 英文仍使用同路径 `?lang=en`，各自 self canonical，zh-CN/en/x-default 互指；需要英文收录时对相应英文最终网址同样检查。
4. 后续观察“已发现—尚未编入索引”、Google 选定的 canonical、抓取时间及引荐页面。Facebook 服务页已经有首页直接链接；本次不能把之前的 GSC 提示断定为当前仍是孤岛页。
5. 使用已登录的浏览器打开 https://pagespeed.web.dev/ ，分别测试首页和 Facebook 服务页的移动端，保留真实分数与截图。当前自动化 API 429、网页 Unable to resolve，现有失败截图不能当作分数报告。
6. 使用 https://search.google.com/test/rich-results 分别测试这两个网址。当前提交后提示 Something went wrong / Log in and try again；需补存真实官方结果。JSON-LD 本地一致性检查通过不代表 Google 官方结果。
7. 确定企业邮箱服务商后提供准确 MX、SPF、DKIM、DMARC 记录。公开邮箱已按要求展示为 milo@yingyaozw.com，微信为 zane_air666；未验证邮箱接收能力，也未自行配置邮件 DNS。

收录、排名、富媒体展现和 AI 引用受各平台判断影响，不作效果或时间承诺。
