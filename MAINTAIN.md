# 发布与回退 · Release and rollback

- 仅发布 docs。保护 main，要求 PR 和独立审查，禁止强推、绕过和自动合并。没有独立审查时保持待审。Publish only docs. Protect main with PRs and independent approval. Block force pushes, bypass and auto-merge. Wait if no reviewer is available.
- 先人工检查全部差异，包括隐藏文件和测试。拒绝不受信代码、外部请求、个人数据和来源不清的素材。Inspect the entire diff including hidden files and tests. Reject untrusted code, external requests, personal data and media without provenance.
- 在隔离环境按 README 检查已审查版本。测试项目子路径、双语、键盘、窄屏、备份恢复和网络。Test reviewed revisions in isolation using the README. Check the project subpath, languages, keyboard, narrow view, backup restore and network.
- 记录可用版本，批准合并后核实 Pages 来自 main 的 docs，匿名打开复测。Record a known good revision. After approval and merge verify Pages serves docs from main and retest signed out.
- 故障时暂停公开，建回退 PR，重审测试，恢复后检查旧备份。In an incident unpublish, open a revert PR, review and test again, then verify older backups after restoration.
