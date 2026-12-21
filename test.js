const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "main.js"), "utf8");
const notices = [];

class Modal {
  constructor() {
    this.contentEl = {
      empty() {},
      createEl() { return this; }
    };
  }
  open() { this.onOpen(); }
  close() {}
}

class Plugin {
  addCommand(command) {
    this.commands = this.commands || [];
    this.commands.push(command);
  }
  addSettingTab() {}
}

class Setting {
  addButton(callback) {
    callback({
      setButtonText() { return this; },
      setCta() { return this; },
      onClick() { return this; }
    });
    return this;
  }
  setName() { return this; }
  setDesc() { return this; }
}

const moduleForPlugin = { exports: {} };
vm.runInNewContext(source, {
  require(name) {
    assert.equal(name, "obsidian");
    return {
      Modal,
      Notice: class { constructor(message) { notices.push(message); } },
      Plugin,
      PluginSettingTab: class {},
      Setting,
      normalizePath: (value) => value.replace(/\/+/g, "/")
    };
  },
  module: moduleForPlugin,
  console
});
const ADEPlugin = moduleForPlugin.exports;

function createApp(initial = {}) {
  const entries = new Map(Object.entries(initial).map(([name, content]) => [
    name,
    { name: name.split("/").at(-1), path: name, content }
  ]));
  const writes = [];
  let opened = null;
  const vault = {
    getAbstractFileByPath: (name) => entries.get(name),
    getRoot: () => ({
      children: [...entries.values()].filter((item) => !item.path.includes("/"))
    }),
    getMarkdownFiles: () => [...entries.values()].filter((item) => item.path.endsWith(".md")),
    async createFolder(name) {
      if (entries.has(name)) throw new Error("Folder exists");
      entries.set(name, { name: name.split("/").at(-1), path: name, children: [] });
      writes.push(name);
    },
    async create(name, content) {
      if (entries.has(name)) throw new Error("File exists");
      const file = { name: name.split("/").at(-1), path: name, content };
      entries.set(name, file);
      writes.push(name);
      return file;
    }
  };
  return {
    app: {
      vault,
      workspace: {
        getLeaf: () => ({
          async openFile(file) { opened = file; }
        })
      }
    },
    entries,
    writes,
    get opened() { return opened; }
  };
}

test("fresh install creates only the ADE folder and 14 local notes", async () => {
  const fixture = createApp({ "Existing.md": "keep me" });
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.installWorkspace();

  const notes = [...fixture.entries.values()].filter((item) =>
    item.path.startsWith("Personal ADE/") && item.path.endsWith(".md")
  );
  assert.equal(notes.length, 14);
  assert.equal(fixture.entries.get("Existing.md").content, "keep me");
  assert.ok(fixture.writes.every((name) => name === "Personal ADE" || name.startsWith("Personal ADE/")));
  assert.equal(fixture.opened.path, "Personal ADE/README.md");
  assert.ok(notes.some((item) => item.path.endsWith("Existing-Vault-Migration.md")));
  assert.ok(notes.some((item) => item.path.endsWith("IO-and-Lineage.md")));
});

test("repeat install does not change existing workspace content", async () => {
  const fixture = createApp();
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.installWorkspace();
  const count = fixture.writes.length;
  fixture.entries.get("Personal ADE/README.md").content = "my edits";
  await plugin.installWorkspace();
  assert.equal(fixture.writes.length, count);
  assert.equal(fixture.entries.get("Personal ADE/README.md").content, "my edits");
  assert.match(notices.at(-1), /already exists/);
});

test("existing destination blocks setup without any write", async () => {
  const fixture = createApp({ "Personal ADE": null });
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.installWorkspace();
  assert.equal(fixture.writes.length, 0);
});

test("inventory is read-only", () => {
  const fixture = createApp({ "Notes.md": "private", "Archive": null });
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  plugin.inspectVault();
  assert.equal(fixture.writes.length, 0);
  assert.equal(fixture.entries.get("Notes.md").content, "private");
});

test("opening the create command does not write before confirmation", async () => {
  const fixture = createApp();
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.onload();
  plugin.commands.find((command) => command.id === "create-ade-workspace").callback();
  assert.equal(fixture.writes.length, 0);
});

test("marketplace identity is retained and generated material has no known private names", async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "manifest.json"), "utf8"));
  assert.equal(manifest.id, "bp-wiki-starter");
  assert.equal(manifest.version, "2.0.0");
  const fixture = createApp();
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.installWorkspace();
  const content = [...fixture.entries.values()]
    .filter((item) => item.path.endsWith(".md"))
    .map((item) => item.content)
    .join("\n");
  assert.doesNotMatch(content, /Creek|马晓川|transsion|jie\.huang3|\/Users\//i);
});
