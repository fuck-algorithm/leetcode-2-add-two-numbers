# 项目协作约定

## GitHub Pages 部署

- 本项目的代码变更完成并通过本地验证后，必须将变更提交并推送到 `main`，通过 `.github/workflows/deploy.yml` 的 GitHub Actions 重新部署 GitHub Pages；不能只停留在本地构建成功。
- 推送后检查对应 GitHub Actions 部署工作流运行结果，并访问线上站点验证发布内容生效；若部署失败，继续排查、修复并重新部署，直到验证通过。
- 提交时只暂存本次任务相关的明确文件路径，不要使用 `git add -A`、`git add .` 或 `git commit -a`。
