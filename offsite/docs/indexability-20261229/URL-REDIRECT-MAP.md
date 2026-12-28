# 旧网址 → 新网址 301 对照表（已确认并上线）

负责人已在本次会话明确回复“确认”；本表已于北京时间 2026-12-29 01:30 的官网发布中启用。生产 72 组主机、协议、路径及语言组合全部单跳验证通过，见 live-supplemental.json。

所有地址均以 https://www.yingyaozw.com 为最终主机，保留英文 ?lang=en。表内构建 HTML 入口为重复内容，保留 301，不删除原入口。

| 旧路径 | 最终路径 | 状态 |
|---|---|---|
| /index.html | / | 301 |
| /quote | /quote/ | 301 |
| /creators | /creators/ | 301 |
| /buyer-qa | /buyer-qa/ | 301 |
| /services/amazon-offsite | /services/amazon-offsite/ | 301 |
| /services/facebook-groups | /services/facebook-groups/ | 301 |
| /services/influencer-video | /services/influencer-video/ | 301 |
| /services/pr-media | /services/pr-media/ | 301 |
| /home.html | / | 301 |
| /home.en.html | /?lang=en | 301 |
| /quote.html | /quote/ | 301 |
| /quote.en.html | /quote/?lang=en | 301 |
| /creators.html | /creators/ | 301 |
| /creators.en.html | /creators/?lang=en | 301 |
| /buyer-qa/index.html | /buyer-qa/ | 301 |
| /buyer-qa/index.en.html | /buyer-qa/?lang=en | 301 |
| /services/amazon-offsite/index.html | /services/amazon-offsite/ | 301 |
| /services/amazon-offsite/index.en.html | /services/amazon-offsite/?lang=en | 301 |
| /services/facebook-groups/index.html | /services/facebook-groups/ | 301 |
| /services/facebook-groups/index.en.html | /services/facebook-groups/?lang=en | 301 |
| /services/influencer-video/index.html | /services/influencer-video/ | 301 |
| /services/influencer-video/index.en.html | /services/influencer-video/?lang=en | 301 |
| /services/pr-media/index.html | /services/pr-media/ | 301 |
| /services/pr-media/index.en.html | /services/pr-media/?lang=en | 301 |

除 .en.html 会明确转入英文版本外，其余旧入口携带 ?lang=en 时转入相应英文规范页；?lang=zh 合并到无 lang 参数中文。其他业务筛选参数保留。http/裸域名与旧路径组合直接到最终 HTTPS www 路径，不先跳中间地址。未知路径保持真实 404。没有业务删除清单，本次不猜测或删除业务页面。
