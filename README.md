# BP-Wiki ADE

BP-Wiki ADE turns an Obsidian vault into a local, human-led AI workbench. It is an open-source successor to BP-Wiki Starter, using the same plugin ID so existing installations can update.

The plugin creates a self-contained Personal ADE folder with starter notes for raw intake, project handoffs, reviewed knowledge, optional methods, and governance. It does not run an AI model or automate your vault in the background.

## What it does

- Creates 14 local Markdown starter files under Personal ADE/ after you confirm.
- Shows a read-only top-level inventory of an existing vault.
- Provides a migration guide that requires an independent backup, file-by-file plan, small-batch test, and human approval before any structural change.
- Keeps source statements, interpretation, and human decisions distinct.

## What it does not do

- No automatic migration, renaming, deletion, or overwrite of existing notes.
- No background scan, daily or nightly scheduler, model call, telemetry, account requirement, or network request.
- No guarantee that another AI tool will follow a generated guide. Agent rules are templates for you to review and activate explicitly.

## Install

Install BP-Wiki ADE from Obsidian Community Plugins. Existing BP-Wiki Starter users receive the 2.0.0 update under the same plugin ID, bp-wiki-starter.

Run **Create ADE workspace** from the command palette. Review the confirmation dialog, then open Personal ADE/README.md. To assess an existing vault first, run **Inspect current vault**; it reads only local file names and counts and makes no changes.

The workspace is created inside the current vault, not as a separate vault. If Personal ADE/ already exists, setup stops without changing it.

On upgrade, any BP-Wiki Starter/ notes created by earlier versions remain untouched. The old template-selector commands are removed; the new ADE workspace is a separate, opt-in folder.

## Model

The starter follows five lanes:

1. **Focus:** current priorities and a review queue.
2. **Raw:** original source material and separate capture notes.
3. **Projects:** one handoff record per active project, with sources and open decisions.
4. **Knowledge and methods:** reviewed entity and framework notes; optional, time-bounded methods.
5. **Governance:** authority, evidence, secrets, distribution, I/O, lineage, and periodic review.

An AI agent may help maintain this structure when you give it access and approve its proposed changes. The plugin itself is not an agent or a synchronization service.

## Privacy and open source

All plugin behavior is local. The code is MIT licensed. Generated starter notes are synthetic and do not contain private project material. Review your own notes before sharing anything from a vault.

The 2.0 release replaces the earlier Public OS Shell and 12-template orientation. Previous versions remain available through Git history and earlier releases.

## Manual installation

Download main.js, manifest.json, and styles.css from a release tagged exactly like the version in manifest.json. Put them in your vault's .obsidian/plugins/bp-wiki-starter/ folder, then enable the plugin.

---

## 中文说明

BP-Wiki ADE 是旧版 BP-Wiki Starter 的开源升级版，沿用插件 ID，方便已安装用户直接更新。它把 Obsidian 作为本地长期资产，把 AI 当作可替换的协作工具。

插件只在你确认后创建 Personal ADE/ 工作台；对已有知识库仅做只读目录盘点，不自动搬迁、覆盖或删除笔记。新建内容包括原件保护、项目接力、知识审查、可选方法、薄版边界、统一 I/O 与血缘复盘模板。

在 Obsidian 命令面板运行 **Create ADE workspace**，确认后打开 Personal ADE/README.md。已有知识库可先运行 **Inspect current vault**，再按迁移指南备份、拟定映射、在副本中小范围试验，并由本人决定是否执行。

插件不会调用模型、上传资料、发送遥测或自动启动定时治理。生成的 Agent 入口只是待审模板，不会自动取得控制权。

从旧版升级后，原 BP-Wiki Starter/ 笔记保留不动；旧模板选择命令退出，新工作台仅在你确认后另行创建。
