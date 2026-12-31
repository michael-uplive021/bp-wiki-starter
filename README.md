# BP-Wiki ADE

**Pick up a project in a new AI chat without explaining it all over again.**

BP-Wiki ADE gives you a place in Obsidian to keep the original notes, the decisions you made, and the questions still open. You can use the notes on your own or share a project brief with whichever AI tool you use next.

## Try it with one meeting

Suppose your team is hosting a workshop. After the meeting, you have three lines worth keeping:

- **Decided:** Registration opens Friday.
- **Still open:** The venue has not confirmed the room capacity.
- **Next step:** Sam will check the seat count on Thursday.

Save the meeting notes in `01_Raw`. Make a copy of `02_Projects/Project-Handoff-Template.md`, add those three lines, and link back to the notes.

On Thursday, share the brief in a new AI chat and ask:

> Can we open registration? Tell me what we agreed on, what still needs checking, and who can confirm it.

Once the venue confirms 40 seats, update the brief. Save the reply with the venue’s details in `03_Knowledge` so you can find it when you plan the next workshop.

## Get started

1. Install and enable **BP-Wiki ADE** in Community plugins.
2. Open the command palette, run **Create ADE workspace**, and confirm.
3. Obsidian opens `Personal ADE/README.md`. Start with one project. The other templates are there when you need them.

The plugin creates 14 Markdown files in a new `Personal ADE/` folder in your current vault. **Inspect current vault** shows your note count and top-level entries without changing anything. Existing notes stay where they are, including files from BP-Wiki Starter.

The plugin runs locally. It doesn't call an AI model or upload notes. You choose what to share.

---

## 中文说明

**换个 AI，或者隔了一周再开新对话，项目都能从上次停下的地方继续。**

BP-Wiki ADE 在你的 Obsidian 笔记库里建一个个人工作台。原始资料留在手边，每个项目用一张「接力卡」记下进展。自己回看、交给同事，或请 AI 接着做，都可以从这张卡开始。

### 一场会，留三行

比如你在筹备一场工作坊。会后，把纪要放进 `01_Raw`，复制一份 `02_Projects/Project-Handoff-Template.md`，贴上纪要链接，再写三行：

- **已定：** 周五开放报名。
- **待确认：** 场地能坐多少人？
- **下一步：** 小林周四联系场地方，确认座位数。

周四，开一个新对话，把这张卡发给 AI，问一句：

> 现在能开放报名了吗？哪些事已经定了，还差谁确认什么？

场地方回复「能坐 40 人」后，把人数补到接力卡里。再把回复和日期记在 `03_Knowledge` 的场地笔记里。下次办活动，搜场地名就能查到上次的答复。

### 第一次怎么用

1. 在「第三方插件」中搜索 **BP-Wiki ADE**，安装并启用。
2. 打开命令面板，运行 **Create ADE workspace**，点击 **Create**。
3. 插件会打开 `Personal ADE/README.md`。先选一个手头的项目试试，其他模板用到再看。

插件会在当前库的 `Personal ADE/` 文件夹里创建 14 份 Markdown 文件。已有笔记和旧版 BP-Wiki Starter 的内容都留在原处。想先看看库里有什么，可以运行 **Inspect current vault**，查看笔记数量和最外层的文件与文件夹。

插件在本地运行，不调用模型，也不上传笔记。哪些资料交给 AI，由你决定。

---

**Manual installation / 手动安装** · Download `main.js`, `manifest.json`, and `styles.css` from the [same release](https://github.com/michael-uplive021/bp-wiki-starter/releases/latest). Put them in `.obsidian/plugins/bp-wiki-starter/` inside your vault, then enable the plugin.

[MIT License](https://github.com/michael-uplive021/bp-wiki-starter/blob/main/LICENSE)
