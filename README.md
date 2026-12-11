# Jiarui Li 的个人主页

**线上地址 → <https://jair0824.github.io>**

一个**零依赖**的双语个人网站：等离子体物理方向的学术主页 + 独立合作页，外加一个只在本机运行的可视化内容工作台。没有框架、没有 bundler、没有 `node_modules`——浏览器端只有一个 ES2022 脚本。

## 网站里有什么

**学术主页**：关于我 · 研究兴趣 · 论文与成果 · 近期动态 · 学术概览（时间线）· GitHub 贡献热图

**服务页**：可承接的工作 · 已完成案例（真实截图卡片）· 联系方式

- 中英文一键切换，语言偏好跨页保持
- **章节开关**：任何板块都能在工作台里一键隐藏，导航项跟着消失
- 视觉：浅色学术期刊排版 + 玄光紫 + **实时 KMAX 式磁镜 FRC 磁场**（真空轴向场 + 环向电流环 + 两端磁镜线圈，磁力线由 RK2 数值积分绘出：芯内闭合磁面、分隔面、轴上 X 点与 O 点、两端镜喉）+ 沿磁力线漂移的带电粒子（芯外沿场线、芯内绕 O 点旋转）
- 动效克制：滚动渐现、悬停微交互，全部尊重系统的"减少动态效果"设置

## 为什么没有框架

内容驱动型个人网站的生命周期是"几天改一次内容，几年不动架构"。框架的构建链在这个场景里是负债不是资产。这套站点的替代方案：

- **内容即数据**：一切内容（连图标、界面文案都在内）住在 `content/site.json`，HTML 里没有第二份
- **校验前置**：中英文键集合一致、资源文件真实存在、出版物去重——构建时失败，坏数据进不了线上
- **构建期定稿**：元数据、OG、JSON-LD、联系方式、sitemap 在构建时写进 HTML；浏览器只负责语言切换和动效
- **发布门禁**：CI 顺序为 `更新热图 → validate → test（25 个用例）→ build → deploy`，任何一步红就不部署

更完整的架构解剖见 [docs/anleeno-borrowing-review.md](docs/anleeno-borrowing-review.md)。

## 改内容：工作台

1. 双击 `start-workbench.cmd`（需要 Node.js 20+）
2. 浏览器自动打开 `http://127.0.0.1:4310/workbench/`
3. 左侧表单编辑，右侧实时预览（桌面/手机两档）
4. 「保存并预览」原子写入 `content/site.json`；「发布到 GitHub」提交并推送，冲突自动合并、失败分类提示、本地提交永不丢失

不想用表单也可以直接改 `content/site.json`——它带 JSON Schema，VS Code 里有补全和内联报错，改完跑 `npm run validate`。

## 部署：GitHub Actions → Pages

`push main` / 每天 10:17（北京时间）/ 手动触发，都会走同一条流水线。

首次配置只有两步：

1. **Settings → Pages → Source 选 `GitHub Actions`**（⚠️ 如果保持 `Deploy from a branch`，整个仓库会原样公开——工作台、工具脚本、文档全部可访问，且构建期注入全部失效）
2. **Settings → Secrets and variables → Actions** 添加 `PERSONAL_GITHUB_TOKEN`：本人账号的 PAT，勾 `read:user`。贡献热图靠它同步私有贡献；不配置会**故意让部署失败**，保住上一次成功的页面——宁可不更新，也不静默降级

每次构建给 `styles.css` / `site.js` 打版本戳，发布后访客立刻拿到新文件，没有 10 分钟缓存空窗。

## 仓库结构

| 路径 | 职责 | 会发布吗 |
| --- | --- | --- |
| `index.html` / `work.html` | 页面骨架 + 首屏兜底文案（联系方式是构建期占位符） | ✅ |
| `assets/` | 样式、渲染脚本、图标、简历、头像、贡献热图 | ✅ |
| `content/` | `site.json` 唯一内容源 + 编辑器 Schema | ✅ |
| `workbench/` | 本机内容工作台（表单 + 预览 + 发布） | ❌ |
| `tools/` | 构建、校验、测试、工作台服务、热图生成 | ❌ |
| `docs/` | 架构解剖与借鉴清单 | ❌ |

## 命令

```powershell
npm start      # 启动工作台（127.0.0.1:4310）
npm run build  # 产出 _site/（校验 → 元数据注入 → sitemap/robots）
npm test       # 25 个用例：内容校验 17 + 构建注入 8
npm run validate
```

无第三方依赖，不需要 `npm install`。

## 约定

任何新内容类型都走同一条五步链：**JSON 字段 → Schema → 工作台表单 → 校验器 → 渲染器**——绝不在 HTML 里写死第二份数据。
