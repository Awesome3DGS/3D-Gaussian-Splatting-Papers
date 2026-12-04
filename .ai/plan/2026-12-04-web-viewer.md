# Web 静态前端：Markdown 仓库可视化 + GitHub Pages 自动部署
Date: 2026-12-04
Status: done

## Summary
在 `web/` 下新建 Vite + React 19 + Tailwind v4 静态站点，构建期把 README、年份会议文档、`abs/` 摘要、归档切片、Survey、Changelog 解析成 JSON 并渲染；`.github/workflows/deploy-web.yml` 在 main 上按路径触发构建并部署到 GitHub Pages。

---

## Goal
不改动仓库原有 Markdown 内容的前提下，为论文仓库提供可搜索、可按会议/归档浏览的静态网页，并随仓库更新自动重新部署。

## Acceptance Criteria
- [x] `web/` 内 `npm run dev` / `npm run build` 可用，构建产物为纯静态文件
- [x] 页面覆盖 README 索引、44 个年份会议文档、8 个归档切片、Survey Papers、Changelog
- [x] 各文档计数与 README 声明计数一致（venues 1290 / archive 1395 / survey 12 / pool 154）
- [x] 每篇论文可打开详情：作者、单位、arXiv、Code、中英摘要
- [x] 支持全站搜索、页内筛选、排序、原始 Markdown 查看
- [x] GitHub Pages 子路径部署可用（`VITE_BASE` + `404.html` SPA 回退）

## Key Decisions
- **解析在构建期完成**：`web/scripts/build-data.mjs` 读取仓库根 Markdown 生成 `web/src/data/*.json`，该目录被 gitignore，`prebuild` 自动执行，避免数据双份维护。
- **摘要去重单存**：`abstracts.json` 按 arXiv ID 存一份摘要，其余文档只存条目元数据，避免 6.8MB 重复文本。
- **abs 全量索引**：`abs-index.json` 覆盖全部 abs 页；只在 abs 存在、未进任何文档的论文（如 2308.04079 原始 3DGS）仍可从“摘要库”进入详情。
- **原始 Markdown 视图**：按 `####` 切块做关键词过滤，保持“原文 + 可筛选”两种使用方式。
- **部署**：`on.push.paths` 限定论文/Markdown/web 变更触发；Pages 源设为 GitHub Actions；`postbuild` 生成 `404.html` 支持深链。

## Changes
- 新增 `web/`（React 应用：组件/页面/数据解析/Markdown 渲染/冒烟测试脚本）
- 新增 `.github/workflows/deploy-web.yml`
- 未修改 README、年份文档、abs、archive 等既有内容

## Notes
- 首个页面加载约 3MB gzip（含全部条目元数据），后续 Markdown 原文按需 chunk 加载。
- 仓库根 `scripts/` 目录在 AGENTS.md 中提及但当前不存在；数据脚本放在 `web/scripts/` 以免与工作流约定冲突。
- 本地验收使用 `npm run preview`（端口 4173）或 `npm run dev`（端口 5173）。
