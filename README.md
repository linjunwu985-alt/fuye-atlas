<p align="center">
  <a href="https://linjunwu985-alt.github.io/fuye-atlas/">
    <img src="online.svg" alt="在线访问网站" height="56">
  </a>
</p>

# 副业图谱 · Side Hustle Atlas

把「副业」这件事拆成可验证动作的单页网站：60 个副业方向、6 套判断方法、83 个 GitHub 开源项目实测数据、9 组全球副业榜单。

线上地址：<https://linjunwu985-alt.github.io/fuye-atlas/>

## 这个站解决什么问题

副业失败通常不是「做不出来」，而是「做出来了但没人买」。所以每个方向都写清四件事：

- **谁付钱**（买家画像）
- **卖什么**（最小可售物）
- **第一步**（本周就能做的验证动作）
- **什么证据出现才值得继续**（停止条件）

## 数据来源与口径

| 部分 | 来源 | 口径 |
|---|---|---|
| 83 个 GitHub 项目 | GitHub REST API 逐个仓库实测（2026-12-13） | **已核实**：星数、fork、最近推送、许可证均为接口返回值 |
| 9 组全球榜单 | Bankrate / Pew / Shopify·Intuit / Upwork / FlexJobs / GOBankingRates / 后浪研究所 / 闲鱼 / 艾媒·艾瑞·智联 | **公开口径**：机构、地区、年份、口径类型均已标注，不可跨榜加总 |
| 60 个副业方向 | 个人笔记整理（飞书「副业相关」81 条 + 49 项对比 + 多入口方向地图） | **研究判断**：匹配度与阶段划分是判断，不是实测 |
| 收入区间 / 客单价 | 原始笔记中的假设 | **未验证**：无样本、无成本口径，不构成收益承诺 |

### 关于仓库迁移

实测中发现并已按接口返回值更正的组织迁移：

- `comfyanonymous/ComfyUI` → `Comfy-Org/ComfyUI`
- `All-Hands-AI/OpenHands` → `OpenHands/OpenHands`
- `calcom/cal.com` → `calcom/cal.diy`
- `facebook/docusaurus` → `meta/docusaurus`
- `AmruthPillai/Reactive-Resume` → `reactive-resume/reactive-resume`

许可证标识中 `NOASSERTION` 表示无法自动识别，商用前必须人工核对；`无许可` 表示未声明许可证。

## 本地运行

纯静态，无构建、无外部依赖、无 CDN、无字体请求：

```bash
cd fuye-atlas
python3 -m http.server 8787
# 打开 http://127.0.0.1:8787/
```

## 刷新数据

```bash
# 1. 重新实测星数（需要已登录的 gh CLI）
./scripts/fetch_repos.sh > assets/repos.raw.jsonl

# 2. 重新编译数据层
python3 scripts/build_data.py

# 3. 提交
git add -A && git commit -m "refresh repo metrics" && git push
```

## 结构

```
index.html            页面结构
assets/styles.css     设计系统（苹果风格：磨砂导航/大字排版/滚动入场）
assets/app.js         渲染与交互（筛选、搜索、展开、分组）
assets/data.js        自动生成的数据层（勿手改）
assets/repos.raw.jsonl GitHub API 原始返回
scripts/fetch_repos.sh 仓库实测脚本
scripts/build_data.py  数据编译脚本
```

## 声明

本站供个人决策参考，不是课程，不是收益承诺。不虚构需求、客户、案例与收入；所有未验证项已标注。
