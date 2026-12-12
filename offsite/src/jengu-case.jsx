import { t, languageHref } from '../shared/language.mjs'
import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import './jengu-case.css'

const productPlans = [
  ['T1', '从桌面场景切入', '计划匹配 3 位创作者，安排 2 场 Facebook 群组活动和 1 项 Deals 推广。先用家居内容展示摆放效果，再观察优惠能否带来商品页访问。'],
  ['M1', '把养护过程拍清楚', '计划匹配 7 位创作者，安排 4 场 Facebook 群组活动和 3 项 Deals 推广。用操作演示回答买家的养护疑问，再分批安排优惠活动。'],
  ['M1 Ultra', '先准备造景内容', '计划制作 1 项造景视频素材。首轮活动集中在 T1 和 M1，Ultra 待美国站商品链接与优惠条件确认后再评估。']
]

export default function JenguCase() {
  return (
    <article id="jengu-case" className="jengu-case" aria-labelledby="jengu-case-title">
      <header className="jengu-case-intro">
        <span className="home-kicker">{t("合作方案 · 亚马逊美国站")}</span>
        <h3 id="jengu-case-title">{t("画法几何 Jengu")}</h3>
        <p className="jengu-case-lead">{t("把首轮推广集中在 T1 和 M1")}</p>
        <p>{t("画法几何计划把鱼缸产品带到亚马逊美国站。桌面摆放、日常养护和进阶造景是三种不同的购买需求。 客户最终选定了为期 12 周的「双品增长」方案。方案计划匹配 10 位创作者，安排 6 场 Facebook 群组活动和 4 项 Deals 推广。")}</p>
        <p className="jengu-case-note">{t("M1 分配了 10 位创作者中的 7 位，以及 4 项 Deals 推广中的 3 项。方案让 M1 用更多演示内容回答养护问题，也为 T1 保留独立的桌面场景和促销测试。")}</p>
      </header>
      <div>
        <dl className="jengu-case-plans">
          {productPlans.map(([model, title, description]) => (
            <div key={model}>
              <dt><span>{t(model)}</span>{t(title)}</dt>
              <dd>{t(description)}</dd>
            </div>
          ))}
        </dl>
        <p className="jengu-case-note">
          <strong>{t("复盘怎么判断。")}</strong>{t(" 按型号和渠道核对实际发布、商品页访问、可归因订单及折扣后的利润。访问和购买表现都好、利润也能覆盖推广成本的渠道，可优先考虑续投。点击多但购买少时，先查优惠能否正常使用、商品页是否讲清卖点，以及库存能否承接，再决定是否追加预算。")}</p>
        <a href={languageHref("#cooperation")} className="home-text-link">{t("了解合作流程 ")}<ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}
